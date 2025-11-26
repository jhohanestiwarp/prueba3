CREATE OR REPLACE PROCEDURE public.bpm_startactivity(
	"ProcessId" integer,
	"ActivityId" integer,
	"UserExecution" character varying,
	"HumanTask" boolean,
	"ActivityName" character varying,
	"ActivityCatchMessageName" character varying)
LANGUAGE 'plpgsql'
AS $BODY$
DECLARE
    cod_stage bigint;
    created_at timestamp without time zone := localtimestamp;
	
BEGIN  

	select max("idProcessStage")
		into cod_stage
	from public.process_stages 
		inner join public.process_instance on public.process_instance."idProcessInstance" = public.process_stages."processInstanceIdProcessInstance"
	where public.process_instance."idProcessInstanceBPM" = "ProcessId"
		and public.process_stages."isActive" = true;

    INSERT INTO public.activity_stats ("processStageIdProcessStage","idActivityBPM", "activityName", "activityCatchMessageName","userExecution", "isHumanTask","dateStart","isActive","slaAccomplished")
    VALUES (cod_stage, "ActivityId", "ActivityName", "ActivityCatchMessageName", "UserExecution", "HumanTask", created_at, true, true);
END;
$BODY$;
