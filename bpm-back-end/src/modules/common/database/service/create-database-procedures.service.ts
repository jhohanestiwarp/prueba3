import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import fs = require('fs');

@Injectable()
export class CreateDatabaseProcedureService {

    constructor(
        @InjectDataSource()
        private dataSource: DataSource,
    ) {    

        //Start Process

        const urlScript=[
            "./scripts/bpm_startprocessinstance.sql",
            "./scripts/bpm_endprocessinstance.sql",
            "./scripts/bpm_startactivity.sql",
            "./scripts/bpm_endactivity.sql",
            "./scripts/bpm_startprocessstage.sql",
            "./scripts/fn_getreference.sql",
            "./scripts/fn_abandonedactivities.sql",
            "./scripts/fn_namebystagename.sql"
        ];
        for(const url of urlScript){
            const script = fs.readFileSync((url),'utf8');
            this.dataSource.query(script);
        }
    }
    
}
