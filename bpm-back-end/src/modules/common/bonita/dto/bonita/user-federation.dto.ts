export interface UserFederation {
    id: number;
    userName: string;
    firstname: string;
    lastname: string;
    enabled: boolean;
    creation_date: Date;
    created_by_user_id: number;
    title: string;
    manager_id: number;
    job_title: string;
    last_update_date: Date;
    idSucursal: string;
}
