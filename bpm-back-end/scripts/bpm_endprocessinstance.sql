CREATE OR REPLACE PROCEDURE public.bpm_endprocessinstance(
	"ProcessInstanceBPM" integer,
	"ProcessCompleted" boolean,
	"ProcessResult" character varying)
LANGUAGE 'plpgsql'
AS $BODY$
DECLARE
    cod_stage bigint;
    updated_at timestamp without time zone := localtimestamp;
	
BEGIN  

	select max("idProcessStage")
		into cod_stage
	from public.process_stages 
		inner join public.process_instance on public.process_instance."idProcessInstance" = public.process_stages."processInstanceIdProcessInstance"
	where public.process_instance."idProcessInstanceBPM" = "ProcessInstanceBPM"
		and public.process_stages."isActive" = true;

	UPDATE public.process_stages
	SET "dateEnd" = updated_at,
		"isActive" = false,
		"slaAccomplished" = true
	WHERE "idProcessStage" = cod_stage;

	UPDATE public.process_instance
	SET "dateEnd" = updated_at,
		"isActive" = false,
		"processCompleted" = "ProcessCompleted",
		"processResult" = "ProcessResult"
	WHERE "idProcessInstanceBPM" = "ProcessInstanceBPM";

END;
$BODY$;
