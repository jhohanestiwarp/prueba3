CREATE OR REPLACE PROCEDURE public.bpm_endactivity(
	"ActivityId" integer,
	"UserExecution" character varying,
	"isSlaAccomplished" boolean)
LANGUAGE 'plpgsql'
AS $BODY$
DECLARE
    updated_at timestamp without time zone := localtimestamp;
	
BEGIN  

    UPDATE public.activity_stats 
	SET "userExecution" = "UserExecution",
		"dateEnd" = updated_at,
		"isActive" = false,
		"slaAccomplished" = "isSlaAccomplished"
    WHERE "idActivityBPM" = "ActivityId";
END;
$BODY$;
