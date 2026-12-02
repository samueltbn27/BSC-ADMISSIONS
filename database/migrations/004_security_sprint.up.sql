-- Additive security sprint: explicit identity links; append-only backend events.
CREATE TABLE bsc.external_identities (
    issuer text NOT NULL CHECK (length(issuer) BETWEEN 1 AND 500),
    subject text NOT NULL CHECK (length(subject) BETWEEN 1 AND 255),
    user_id uuid NOT NULL REFERENCES bsc.users(id) ON DELETE RESTRICT,
    PRIMARY KEY (issuer, subject), UNIQUE (issuer, user_id)
);
CREATE TABLE bsc.security_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    actor_id uuid REFERENCES bsc.users(id) ON DELETE RESTRICT,
    actor_role text CHECK (actor_role IN ('applicant','committee','admin')),
    action text NOT NULL CHECK (action ~ '^[a-z_.]{1,80}$'),
    resource_type text NOT NULL CHECK (length(resource_type) BETWEEN 1 AND 100),
    resource_id uuid, result text NOT NULL CHECK (result IN ('success','failure','denied')),
    correlation_id uuid NOT NULL,
    metadata jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(metadata) = 'object' AND octet_length(metadata::text) < 512)
);
CREATE INDEX security_events_time ON bsc.security_events(occurred_at DESC);
CREATE FUNCTION bsc_api.resource_attributes(p_actor uuid,p_application uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,bsc,pg_temp AS $$
DECLARE app bsc.applications; owner_id uuid;
BEGIN
 app := bsc._application(p_actor,p_application);
 SELECT user_id INTO owner_id FROM bsc.applicant_profiles WHERE id=app.applicant_profile_id;
 RETURN jsonb_build_object('ownerId',owner_id,'status',app.status);
END $$;
CREATE FUNCTION bsc.reject_security_event_mutation() RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog AS $$ BEGIN RAISE EXCEPTION USING ERRCODE='42501', MESSAGE='Append-only audit'; END $$;
CREATE TRIGGER immutable_security_events BEFORE UPDATE OR DELETE OR TRUNCATE ON bsc.security_events
FOR EACH STATEMENT EXECUTE FUNCTION bsc.reject_security_event_mutation();
CREATE FUNCTION bsc_auth.resolve_identity(p_issuer text, p_subject text) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,bsc,pg_temp AS $$
 SELECT jsonb_build_object('id',u.id,'email',u.email,'role',u.role_code)
 FROM bsc.external_identities i JOIN bsc.users u ON u.id=i.user_id
 WHERE i.issuer=p_issuer AND i.subject=p_subject AND u.account_status='active';
$$;
CREATE FUNCTION bsc_api.record_security_event(p_actor uuid,p_action text,p_resource text,p_id uuid,p_result text,p_correlation uuid,p_status integer)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,bsc,pg_temp AS $$
DECLARE event_id uuid; r text;
BEGIN
 SELECT role_code INTO r FROM bsc.users WHERE id=p_actor;
 INSERT INTO bsc.security_events(actor_id,actor_role,action,resource_type,resource_id,result,correlation_id,metadata)
 VALUES(p_actor,r,p_action,p_resource,p_id,p_result,p_correlation,jsonb_build_object('http_status',p_status)) RETURNING id INTO event_id;
 RETURN event_id;
END $$;
CREATE FUNCTION bsc_api.list_security_events(p_actor uuid,p_limit integer DEFAULT 50,p_offset integer DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,bsc,pg_temp AS $$
BEGIN
 IF bsc._role(p_actor)<>'admin' THEN RAISE EXCEPTION USING ERRCODE='42501',MESSAGE='Access denied'; END IF;
 IF p_limit NOT BETWEEN 1 AND 100 OR p_offset NOT BETWEEN 0 AND 100000 THEN RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='Invalid pagination'; END IF;
 RETURN jsonb_build_object('total',(SELECT count(*) FROM bsc.security_events),'logs',coalesce((SELECT jsonb_agg(to_jsonb(e)) FROM (SELECT * FROM bsc.security_events ORDER BY occurred_at DESC,id LIMIT p_limit OFFSET p_offset) e),'[]'::jsonb));
END $$;
REVOKE ALL ON bsc.external_identities,bsc.security_events FROM PUBLIC,bsc_runtime,bsc_authenticator;
REVOKE ALL ON FUNCTION bsc_auth.resolve_identity(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION bsc_auth.resolve_identity(text,text) TO bsc_authenticator;
GRANT EXECUTE ON FUNCTION bsc_api.record_security_event(uuid,text,text,uuid,text,uuid,integer),bsc_api.list_security_events(uuid,integer,integer) TO bsc_runtime;
GRANT EXECUTE ON FUNCTION bsc_api.resource_attributes(uuid,uuid) TO bsc_runtime;
