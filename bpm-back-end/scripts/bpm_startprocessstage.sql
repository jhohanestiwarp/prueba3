CREATE OR REPLACE PROCEDURE public.bpm_startprocessstage(
	"ProcessInstanceBPM" integer,
	"InitialStageName" character varying,
	"InitialStageSLA" integer)
LANGUAGE 'plpgsql'
AS $BODY$
DECLARE
	cod_processInstance bigint;
	cod_stage bigint;
    created_at timestamp without time zone := localtimestamp;
	
BEGIN  

	select max("idProcessInstance")
		into cod_processInstance
	from public.process_instance 
	where public.process_instance."idProcessInstanceBPM"="ProcessInstanceBPM";

	select max("idProcessStage")
		into cod_stage
	from public.process_stages 
		inner join public.process_instance on public.process_instance."idProcessInstance" = public.process_stages."processInstanceIdProcessInstance"
	where public.process_instance."idProcessInstance" = cod_processInstance
		and public.process_stages."isActive" = true;

	UPDATE public.process_stages
	SET "dateEnd" = created_at,
		"isActive" = false,
		"slaAccomplished" = true
	WHERE "idProcessStage" = cod_stage;

	INSERT INTO public.process_stages ("processInstanceIdProcessInstance", "stageName", "stageSLA", "dateStart", "isActive", "slaAccomplished")
	VALUES (cod_processInstance, "InitialStageName", "InitialStageSLA", created_at, true, true);
END;
$BODY$;
