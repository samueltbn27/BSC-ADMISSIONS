DROP FUNCTION bsc_api.list_security_events(uuid,integer,integer);
DROP FUNCTION bsc_api.record_security_event(uuid,text,text,uuid,text,uuid,integer);
DROP FUNCTION bsc_auth.resolve_identity(text,text);
DROP FUNCTION bsc_api.resource_attributes(uuid,uuid);
DROP TABLE bsc.security_events;
DROP FUNCTION bsc.reject_security_event_mutation();
DROP TABLE bsc.external_identities;
