import { HttpStatus, Controller } from "@nestjs/common";
import { Response } from 'express';
import { Logger } from "../../logger/services/logger.service";
import { DatabaseAccessService } from "./database-access.service";
import { StartActivityDto } from "../dto/activity-stats/start-activity.dto";
import { EndActivityDto } from "../dto/activity-stats/end-activity.dto";
import { StartProcessInstanceDto } from "../dto/activity-stats/start-processinstance.dto";
import { EndProcessInstanceDto } from "../dto/activity-stats/end-processinstance.dto";
import { StartProcessStageDto } from "../dto/activity-stats/start-processstage.dto";
import { defer, delay, delayWhen, of, retry, tap } from 'rxjs';


@Controller()
export class DatabaseAccessController {

    private activityRetry: number = process.env.ACTIVITY_RETRY ? parseInt(process.env.ACTIVITY_RETRY) : 1;
    private retryDelay: number = process.env.RETRY_DELAY ? parseInt(process.env.RETRY_DELAY) : 1000; // Delay in milliseconds

    constructor(
        private readonly logger: Logger,
        private readonly databaseAccessService: DatabaseAccessService
    ) {
        this.logger.setDetails({
            controllerName: "DatabaseAccessService",
            description: "DatabaseAccess Controller"
        });
    }

    public async startActivity(payload: StartActivityDto, res: Response) {
        defer(() => this.databaseAccessService.ejecutarProcedimientoStartActivity(payload))
            .pipe(
                retry({
                    count: this.activityRetry,
                    delay: (error, retryCount) => of(error).pipe(                        
                        tap(() => console.log(`Retry attempt #${retryCount + 1} | startActivity`)),
                        delayWhen(() => of(null).pipe(delay(this.retryDelay)))
                    )
                })
            )
            .subscribe({
                next: (result) => res.status(HttpStatus.OK).json(result).send(),
                error: (error) => {                    
                    console.log(`All attempts failed startActivity: ${error} payload: ${JSON.stringify(payload)}`);
                    res.status(HttpStatus.BAD_REQUEST).send();
                }
            });
    }

    public async endActivity(payload: EndActivityDto, res: Response) {
        defer(() => this.databaseAccessService.ejecutarProcedimientoEndActivity(payload))
            .pipe(
                retry({
                    count: this.activityRetry,
                    delay: (error, retryCount) => of(error).pipe(                        
                        tap(() => console.log(`Retry attempt #${retryCount + 1} | endActivity`)),
                        delayWhen(() => of(null).pipe(delay(this.retryDelay)))
                    )
                })
            )
            .subscribe({
                next: (result) => res.status(HttpStatus.OK).json(result).send(),
                error: (error) => {                    
                    console.log(`All attempts failed endActivity: ${error} payload: ${JSON.stringify(payload)}`);
                    res.status(HttpStatus.BAD_REQUEST).send();
                }
            });
    }

    public async startProcessInstance(payload: StartProcessInstanceDto, res: Response) {
        defer(() => this.databaseAccessService.ejecutarProcedimientoStartProcessInstance(payload))
            .pipe(
                retry({
                    count: this.activityRetry,
                    delay: (error, retryCount) => of(error).pipe(
                        tap(() => console.log(`Retry attempt #${retryCount + 1} | startProcessInstance`)),
                        delayWhen(() => of(null).pipe(delay(this.retryDelay)))
                    )
                })
            )
            .subscribe({
                next: (result) => res.status(HttpStatus.OK).json(result).send(),
                error: (error) => {
                    console.log(`All attempts failed startProcessInstance: ${error} payload: ${JSON.stringify(payload)}`);
                    res.status(HttpStatus.BAD_REQUEST).send();
                }
            });
    }

    public async endProcessInstance(payload: EndProcessInstanceDto, res: Response) {
        defer(() => this.databaseAccessService.ejecutarProcedimientoEndProcessInstance(payload))
            .pipe(
                retry({
                    count: this.activityRetry,
                    delay: (error, retryCount) => of(error).pipe(                        
                        tap(() => console.log(`Retry attempt #${retryCount + 1} | endProcessInstance`)),
                        delayWhen(() => of(null).pipe(delay(this.retryDelay)))
                    )
                })
            )
            .subscribe({
                next: (result) => res.status(HttpStatus.OK).json(result).send(),
                error: (error) => {                    
                    console.log(`All attempts failed endProcessInstance: ${error} payload: ${JSON.stringify(payload)}`);
                    res.status(HttpStatus.BAD_REQUEST).send();
                }
            });
    }

    public async startProcessStage(payload: StartProcessStageDto, res: Response) {
        defer(() => this.databaseAccessService.ejecutarProcedimientoStartProcessStage(payload))
            .pipe(
                retry({
                    count: this.activityRetry,
                    delay: (error, retryCount) => of(error).pipe(                        
                        tap(() => console.log(`Retry attempt #${retryCount + 1} | startProcessStage`)),
                        delayWhen(() => of(null).pipe(delay(this.retryDelay)))
                    )
                })
            )
            .subscribe({
                next: (result) => res.status(HttpStatus.OK).json(result).send(),
                error: (error) => {                    
                    console.log(`All attempts failed startProcessStage: ${error} payload: ${JSON.stringify(payload)}`);
                    res.status(HttpStatus.BAD_REQUEST).send();
                }
            });
    }
}