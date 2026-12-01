// Archivo generado por backend (npm run contract:export). No editar a mano.

export interface paths {
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Comprueba que la API está levantada */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description La API responde */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @constant */
                            status: "ok";
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Crea la cuenta de un dueño */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["RegisterBody"];
                };
            };
            responses: {
                /** @description Cuenta creada */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RegisterResponse"];
                    };
                };
                /** @description Los datos enviados no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "VALIDATION_ERROR",
                         *         "message": "Los datos enviados no son válidos",
                         *         "details": [
                         *           {
                         *             "path": "body.password",
                         *             "message": "Demasiado pequeño: se esperaba que string tuviera >=8 caracteres"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Ya existe una cuenta con ese email (EMAIL_TAKEN) */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "EMAIL_TAKEN",
                         *         "message": "Ya existe una cuenta con ese email",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Inicia sesión y deja la cookie de sesión
         * @description Si las credenciales son válidas, la respuesta trae la cookie httpOnly `session` con un JWT de corta vida (D-10). El frontend no lee el token: el navegador lo manda solo, con `credentials: 'include'`. Después de varios intentos fallidos desde la misma IP, responde 429.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["LoginBody"];
                };
            };
            responses: {
                /** @description Sesión iniciada */
                200: {
                    headers: {
                        /** @description Cookie httpOnly `session` con el JWT */
                        "Set-Cookie"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SessionUser"];
                    };
                };
                /** @description Los datos enviados no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "VALIDATION_ERROR",
                         *         "message": "Los datos enviados no son válidos",
                         *         "details": [
                         *           {
                         *             "path": "body.email",
                         *             "message": "Dirección de correo inválida"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description El email o la contraseña no son correctos (INVALID_CREDENTIALS). Es el mismo error si el email no existe */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "INVALID_CREDENTIALS",
                         *         "message": "El email o la contraseña no son correctos",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Demasiados intentos de inicio de sesión (TOO_MANY_REQUESTS) */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "TOO_MANY_REQUESTS",
                         *         "message": "Demasiados intentos. Probá de nuevo en unos minutos",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cierra la sesión y borra la cookie
         * @description Siempre responde 204, haya o no sesión: cerrar una sesión que ya no existe no es un error.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sesión cerrada. La cookie de sesión se borra */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Datos de la sesión actual
         * @description El panel lo usa para saber si hay sesión y proteger sus rutas (US-14).
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Quién tiene la sesión abierta */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SessionUser"];
                    };
                };
                /** @description No hay sesión o venció (UNAUTHORIZED) */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "UNAUTHORIZED",
                         *         "message": "Necesitás iniciar sesión",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista los negocios de la localidad, paginados
         * @description Público, sin sesión (US-01). Trae 20 negocios por página por defecto y 100 como máximo. Una página fuera de rango devuelve data vacía, no un error. status es el estado en el momento de la consulta, en la zona horaria de la localidad: en pausa, "hoy no abro" y después el horario semanal, en ese orden (RN-01). category (US-03) es el slug de un rubro (los de GET /api/categories): devuelve solo los negocios de ese rubro, y un rubro que no existe da una lista vacía, no un error. q (US-02) es el texto a buscar, hasta 100 caracteres: busca en el nombre y en la descripción, sin distinguir mayúsculas ni tildes ("cafe" encuentra "Café"). Un q vacío cuenta como ausente, y se combina con category: devuelve los negocios que cumplen los dos. openNow (US-04) es true o false: con true devuelve solo los negocios con status.state open en el momento de la consulta; un negocio pausado o con "hoy no abro" nunca figura abierto (RN-01). Con false, o sin openNow, no filtra: no devuelve "solo los cerrados". Se combina con q y category. total y la paginación cuentan solo los negocios encontrados, y si no hay ninguno, data viene vacía. Orden (US-05): los negocios abiertos van primero y, dentro de cada grupo, los más cercanos al visitante. Sin lat y lng, los abiertos siguen primero y dentro de cada grupo el orden es por nombre. lat (-90 a 90) y lng (-180 a 180) (US-06) son la ubicación del visitante: van juntas, y mandar una sola da 400. Con ellas, cada negocio trae distanceMeters (metros en línea recta) y distanceFormatted, listo para mostrar ("350 m" por debajo de 1 km y "1,2 km" desde 1 km). Sin ellas, o si el negocio no tiene coordenadas, los dos vienen en null; un negocio sin coordenadas va después de los que tienen distancia de su grupo.
         */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    limit?: number;
                    q?: string;
                    category?: string;
                    openNow?: string;
                    lat?: number;
                    lng?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Una página del listado */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BusinessListResponse"];
                    };
                };
                /** @description page, limit, lat o lng no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "VALIDATION_ERROR",
                         *         "message": "Los datos enviados no son válidos",
                         *         "details": [
                         *           {
                         *             "path": "query.limit",
                         *             "message": "Demasiado grande: se esperaba que número fuera <=100"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Devuelve la ficha pública de un negocio
         * @description Público, sin sesión (US-08 y US-09). La web la muestra en /negocios/[slug] (D-29). Si el negocio no existe, responde 404 y la web muestra su página 404 (RF-08). Un slug mal escrito (con mayúsculas o tildes) también da 404: ningún negocio lo tiene. status es el estado en el momento de la consulta (RN-01), con la hora de cierre si está abierto y la próxima apertura si no, en UTC. schedule es el horario semanal en hora local de la localidad: siempre 7 días de lunes a domingo, con today para marcar el día de hoy. La web no calcula nada: muestra lo que devuelve la API.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description La ficha del negocio */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BusinessDetail"];
                    };
                };
                /** @description No existe un negocio con ese slug (BUSINESS_NOT_FOUND) */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "BUSINESS_NOT_FOUND",
                         *         "message": "No se encontró el negocio",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista los rubros para el filtro del listado
         * @description Público, sin sesión (US-03). Es una lista fija cargada con el seed, ordenada por nombre. El slug de cada rubro es el valor del parámetro category de GET /api/businesses.
         */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Una página de rubros */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CategoryListResponse"];
                    };
                };
                /** @description page o limit no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "VALIDATION_ERROR",
                         *         "message": "Los datos enviados no son válidos",
                         *         "details": [
                         *           {
                         *             "path": "query.limit",
                         *             "message": "Demasiado grande: se esperaba que número fuera <=100"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        RegisterBody: {
            /** @example duena@ejemplo.com */
            email: string;
            /** @example una-clave-segura */
            password: string;
        };
        LoginBody: {
            /** @example duena@ejemplo.com */
            email: string;
            /** @example una-clave-segura */
            password: string;
        };
        RegisterResponse: {
            /** @example b3f1c2d4-0000-4000-8000-000000000000 */
            id: string;
            /**
             * Format: email
             * @example duena@ejemplo.com
             */
            email: string;
        };
        SessionUser: {
            /** @example b3f1c2d4-0000-4000-8000-000000000000 */
            id: string;
            /**
             * Format: email
             * @example duena@ejemplo.com
             */
            email: string;
            /**
             * @example owner
             * @enum {string}
             */
            role: "owner" | "admin";
        };
        /**
         * @example {
         *       "data": [
         *         {
         *           "slug": "ferreteria-el-tornillo",
         *           "name": "Ferretería El Tornillo",
         *           "category": {
         *             "slug": "ferreteria",
         *             "name": "Ferretería"
         *           },
         *           "photoUrl": null,
         *           "status": {
         *             "state": "paused",
         *             "closesAt": null,
         *             "nextOpeningAt": null
         *           },
         *           "distanceMeters": null,
         *           "distanceFormatted": null
         *         },
         *         {
         *           "slug": "kiosco-la-esquina",
         *           "name": "Kiosco La Esquina",
         *           "category": {
         *             "slug": "kiosco",
         *             "name": "Kiosco"
         *           },
         *           "photoUrl": null,
         *           "status": {
         *             "state": "open",
         *             "closesAt": "2026-11-18T02:30:00.000Z",
         *             "nextOpeningAt": null
         *           },
         *           "distanceMeters": null,
         *           "distanceFormatted": null
         *         }
         *       ],
         *       "page": 3,
         *       "limit": 2,
         *       "total": 10
         *     }
         */
        BusinessListResponse: {
            data: components["schemas"]["BusinessListItem"][];
            page: number;
            limit: number;
            /** @description Negocios que cumplen los filtros */
            total: number;
        };
        BusinessListItem: {
            slug: string;
            name: string;
            category: {
                slug: string;
                name: string;
            };
            photoUrl: string | null;
            status: components["schemas"]["BusinessStatus"];
            /** @description Distancia en línea recta, en metros, desde la ubicación del visitante. null si no mandó lat y lng, o si el negocio no tiene coordenadas */
            distanceMeters: number | null;
            /** @description La misma distancia lista para mostrar: "350 m" por debajo de 1 km y "1,2 km" desde 1 km. null cuando distanceMeters es null */
            distanceFormatted: string | null;
        };
        BusinessStatus: {
            /**
             * @description open: abierto · closed: cerrado · closed_today: hoy no abre · paused: pausado
             * @enum {string}
             */
            state: "open" | "closed" | "closed_today" | "paused";
            /** @description Cuándo cierra. Solo con state open; en el resto, null */
            closesAt: string | null;
            /** @description Cuándo vuelve a abrir. Con state open, o si no tiene turnos cargados, null */
            nextOpeningAt: string | null;
        };
        /**
         * @example {
         *       "slug": "panaderia-la-espiga",
         *       "name": "Panadería La Espiga",
         *       "description": "Pan casero, facturas y tortas por encargo.",
         *       "category": {
         *         "slug": "panaderia",
         *         "name": "Panadería"
         *       },
         *       "photoUrl": null,
         *       "status": {
         *         "state": "open",
         *         "closesAt": "2026-11-17T23:00:00.000Z",
         *         "nextOpeningAt": null
         *       },
         *       "schedule": {
         *         "timezone": "America/Argentina/Buenos_Aires",
         *         "today": 2,
         *         "days": [
         *           {
         *             "dayOfWeek": 1,
         *             "shifts": [
         *               {
         *                 "opensAt": "08:00",
         *                 "closesAt": "20:00"
         *               }
         *             ]
         *           },
         *           {
         *             "dayOfWeek": 2,
         *             "shifts": [
         *               {
         *                 "opensAt": "08:00",
         *                 "closesAt": "20:00"
         *               }
         *             ]
         *           },
         *           {
         *             "dayOfWeek": 3,
         *             "shifts": [
         *               {
         *                 "opensAt": "08:00",
         *                 "closesAt": "20:00"
         *               }
         *             ]
         *           },
         *           {
         *             "dayOfWeek": 4,
         *             "shifts": [
         *               {
         *                 "opensAt": "08:00",
         *                 "closesAt": "20:00"
         *               }
         *             ]
         *           },
         *           {
         *             "dayOfWeek": 5,
         *             "shifts": [
         *               {
         *                 "opensAt": "08:00",
         *                 "closesAt": "20:00"
         *               }
         *             ]
         *           },
         *           {
         *             "dayOfWeek": 6,
         *             "shifts": [
         *               {
         *                 "opensAt": "09:00",
         *                 "closesAt": "13:00"
         *               }
         *             ]
         *           },
         *           {
         *             "dayOfWeek": 7,
         *             "shifts": []
         *           }
         *         ]
         *       }
         *     }
         */
        BusinessDetail: {
            slug: string;
            name: string;
            /** @description Hasta 80 caracteres (RF-16) */
            description: string | null;
            category: {
                slug: string;
                name: string;
            };
            photoUrl: string | null;
            status: components["schemas"]["BusinessStatus"];
            schedule: components["schemas"]["WeeklySchedule"];
        };
        WeeklySchedule: {
            /** @description Zona horaria IANA de la localidad (D-12) */
            timezone: string;
            /** @description Día de la semana de hoy en la localidad (1 lunes a 7 domingo), para marcar "Hoy" */
            today: number;
            /** @description Siempre 7 días, de lunes (1) a domingo (7), aunque no tengan turnos */
            days: components["schemas"]["DaySchedule"][];
        };
        DaySchedule: {
            dayOfWeek: number;
            shifts: components["schemas"]["Shift"][];
        };
        Shift: {
            opensAt: string;
            closesAt: string;
        };
        /**
         * @example {
         *       "data": [
         *         {
         *           "slug": "almacen",
         *           "name": "Almacén"
         *         },
         *         {
         *           "slug": "bicicleteria",
         *           "name": "Bicicletería"
         *         },
         *         {
         *           "slug": "cafeteria",
         *           "name": "Cafetería"
         *         }
         *       ],
         *       "page": 1,
         *       "limit": 3,
         *       "total": 10
         *     }
         */
        CategoryListResponse: {
            data: components["schemas"]["Category"][];
            page: number;
            limit: number;
            /** @description Rubros que hay cargados */
            total: number;
        };
        Category: {
            slug: string;
            name: string;
        };
        /** @description Formato de todas las respuestas de error */
        ErrorResponse: {
            error: {
                /** @example VALIDATION_ERROR */
                code: string;
                /** @example Los datos enviados no son válidos */
                message: string;
                details: unknown[];
            };
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
