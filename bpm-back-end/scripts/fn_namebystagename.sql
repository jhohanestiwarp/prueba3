CREATE OR REPLACE function  fn_nameByStageName(
     varStageName character varying)
     
 returns TABLE(nameActivity varchar)
 LANGUAGE plpgsql
 
AS  $function$
BEGIN  
  return query
    select as2."activityName" 
	from process_stages ps 
	inner join activity_stats as2 ON ps."idProcessStage" = as2."processStageIdProcessStage" 
	where "stageName" = varStageName
	group by as2."activityName";
END;
 $function$