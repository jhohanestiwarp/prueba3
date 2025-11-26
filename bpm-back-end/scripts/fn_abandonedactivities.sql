CREATE OR REPLACE function  fn_abandonedactivities(

     processName character varying,
     timeMeasurement character varying,
     processComment character varying,
     stageNameProcess character varying DEFAULT NULL::character varying,
     activityNameProcess character varying DEFAULT NULL::character varying)
     
 returns table(solicitudes integer)
 LANGUAGE plpgsql
 
AS  $function$
declare

    updated_at timestamp without time zone := localtimestamp;
	value record;

BEGIN  
	
	if(not(activityNameProcess is null)) then
	
		create temp table tempAbandonedActivities on commit drop as
			select pi2."idProcessInstanceBPM",pi2."idProcessInstance", ps."idProcessStage", as2."idActivityStat" 
		    from process p 
			inner join process_versions pv on p."idProcess" = pv."processIdProcess" 
			inner join process_instance pi2 on pv."idProcessVersion" = pi2."processVersionIdProcessVersion" 
			inner join process_stages ps on pi2."idProcessInstance" = ps."processInstanceIdProcessInstance" 
			inner join activity_stats as2 on ps."idProcessStage" = as2."processStageIdProcessStage"
			where p."codProcess" = processName and pi2."isActive" = true and ps."isActive" = true and as2."isActive" = true and
			as2."dateStart" <=(now() - timeMeasurement::interval) and ps."stageName" = stageNameProcess and
		    as2."activityName" = activityNameProcess;
		   
    ELSIF(not(stageNameProcess is null)) then	
     
         create temp table tempAbandonedActivities on commit drop as
			select pi2."idProcessInstanceBPM",pi2."idProcessInstance", ps."idProcessStage", as2."idActivityStat" 
		    from process p 
			inner join process_versions pv on p."idProcess" = pv."processIdProcess" 
			inner join process_instance pi2 on pv."idProcessVersion" = pi2."processVersionIdProcessVersion" 
			inner join process_stages ps on pi2."idProcessInstance" = ps."processInstanceIdProcessInstance" 
			inner join activity_stats as2 on ps."idProcessStage" = as2."processStageIdProcessStage"
			where p."codProcess" = processName and pi2."isActive" = true and ps."isActive" = true and as2."isActive" = true and
			as2."dateStart" <=(now() - timeMeasurement::interval) and ps."stageName" = stageNameProcess;
		   
	else
		
		create temp table tempAbandonedActivities on commit drop as
		    select pi2."idProcessInstanceBPM",pi2."idProcessInstance", ps."idProcessStage", as2."idActivityStat" 
			from process p 
			inner join process_versions pv on p."idProcess" = pv."processIdProcess" 
			inner join process_instance pi2 on pv."idProcessVersion" = pi2."processVersionIdProcessVersion" 
			inner join process_stages ps on pi2."idProcessInstance" = ps."processInstanceIdProcessInstance" 
			inner join activity_stats as2 on ps."idProcessStage" = as2."processStageIdProcessStage"
			where p."codProcess" = processName and pi2."isActive" = true and ps."isActive" = true and as2."isActive" = true and 
		    as2."dateStart" <=(now() - timeMeasurement::interval);
	
	end if;

   	update public.activity_stats
   	set "isActive" = false, "dateEnd" = updated_at, "slaAccomplished" = true, "userExecution" = ''
   	where "idActivityStat" in (select "idActivityStat"  from tempAbandonedActivities);

    update public.process_stages
   	set "isActive" = false, "dateEnd" = updated_at, "slaAccomplished" = true
   	where "idProcessStage" in (select "idProcessStage"  from tempAbandonedActivities);

    update public.process_instance
    set "isActive" = false, "dateEnd" = updated_at, "processCompleted" = true, "processResult" = processComment
  	where "idProcessInstance" in (select "idProcessInstance" from tempAbandonedActivities);
  
  return query
     select "idProcessInstanceBPM" 
     from tempAbandonedActivities
     group by "idProcessInstanceBPM";

END;
 $function$