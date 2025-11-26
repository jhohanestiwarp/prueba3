CREATE OR REPLACE FUNCTION public.fn_getreference("Version" character varying)
    RETURNS character varying
    LANGUAGE 'plpgsql'
    
AS $BODY$
DECLARE
    ref_process character varying;
	cod_process int;

BEGIN
	SELECT MAX("processIdProcess")
		INTO cod_process
	FROM public.process_versions 
	WHERE public.process_versions."version"="Version";

	UPDATE public.process
		SET "processSequence" = (CASE WHEN COALESCE(public.process."processSequence", 999999) = 999999 THEN 0 ELSE public.process."processSequence" + 1 END)
	WHERE public.process."idProcess" = cod_process;
	
	SELECT (CASE 
				WHEN LENGTH(pr."processPrefix") > 0 
					THEN (pr."processPrefix" || '-' || CAST(date_part('year', CURRENT_DATE) as Character Varying) || LPAD(CAST(date_part('month', CURRENT_DATE) as Character Varying), 2, '0') || LPAD(CAST(pr."processSequence" as Character Varying), 6, '0'))
				ELSE
					''
			END) AS reference
		INTO ref_process
	FROM public.process pr
	WHERE pr."idProcess"=cod_process;
	
	RETURN ref_process;
END
$BODY$;