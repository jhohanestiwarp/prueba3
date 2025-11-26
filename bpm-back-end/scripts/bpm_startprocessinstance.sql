CREATE OR REPLACE PROCEDURE public.bpm_startprocessinstance(
	"Version" character varying,
	"CustomerId" integer,
	"ProcessReference" character varying,
	"ProcessInstanceBPM" integer,
	"UserStart" character varying,
	"AgencyCode" character varying,
	"InitialStageName" character varying,
	"InitialStageSLA" integer,
	"ProcessInstanceReference" character varying)
LANGUAGE 'plpgsql'
AS $BODY$
DECLARE
    cod_process bigint;
	ref_process Character Varying := public.fn_getreference("Version");
	cod_processInstance bigint;
	cod_agency bigint;
    created_at timestamp without time zone := localtimestamp;
	
BEGIN  

	select ref_process
		into "ProcessInstanceReference";

	select max("idProcessVersion")
		into cod_process
	from public.process_versions 
	where public.process_versions."version"="Version";

	select max("idAgency")
		into cod_agency
	from public.agencies_rep 
	where public.agencies_rep."agencyCode"="AgencyCode";

    INSERT INTO public.process_instance ("idCustomer", "idProcessReference", "idProcessInstanceBPM", reference, "userStart", "isActive", "dateStart", "processVersionIdProcessVersion", "agencyRepIdAgency")
	VALUES ("CustomerId", "ProcessReference", "ProcessInstanceBPM", ref_process, "UserStart", true, created_at, cod_process, cod_agency);
	
	SELECT currval(pg_get_serial_sequence('process_instance','idProcessInstance'))
		into cod_processInstance;

	INSERT INTO public.process_stages ("processInstanceIdProcessInstance", "stageName", "stageSLA", "dateStart", "isActive", "slaAccomplished")
	VALUES (cod_processInstance, "InitialStageName", "InitialStageSLA", created_at, true, true);
END;
$BODY$;
