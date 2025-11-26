import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuthService } from '../../auth/services/auth.service';

@Injectable()
export class ResponseDecryptInterceptor implements NestInterceptor {
    /*auth: AuthService;
    constructor(
        auth: AuthService
      ) {
       this.auth = auth;
      }*/
    constructor(private authService: AuthService) {}
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

        return next.handle().pipe(
            tap(data => {
                const auth = this.authService;
                if (data?.response?.body) {
                    const responseBody = data.response.body;

                    // Realiza aquí la lógica de desencriptación en responseBody si es necesario
                    // Por ejemplo: responseBody = this.authService.decrypt(responseBody);

                    // Modifica la respuesta con el cuerpo desencriptado
                    data.response.body = responseBody;
                    auth.decryptMessage(data.response.body);
                    console.log(responseBody);
                }

                return data; // Asegúrate de devolver los datos para que la solicitud continúe
            })
        );

    }
}