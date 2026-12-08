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
        /**
         * Crea una cuenta de dueño o cliente
         * @description Permite registrar una cuenta con rol owner (por defecto si no se envía role) o customer. El rol admin no se puede elegir desde el registro público y responde 400.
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
    "/admin/businesses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista comercios según su estado de moderación
         * @description Solo para administradores. Filtra por status (pending por defecto, approved o rejected), ordenados del más reciente al más antiguo.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Estado de moderación a listar (por defecto pending) */
                    status?: "pending" | "approved" | "rejected";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Listado de comercios en el estado pedido */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminBusinessListResponse"];
                    };
                };
                /** @description El parámetro status no es válido (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description La cuenta no tiene rol de administrador (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "No tenés permiso para esta acción",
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
    "/admin/businesses/{slug}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Aprueba un comercio para su publicación pública
         * @description Solo para administradores. Pasa approvalStatus a approved, limpia rejectionReason y envía un correo de confirmación al dueño.
         */
        post: {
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
                /** @description Comercio aprobado */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminBusinessActionResponse"];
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
                /** @description La cuenta no tiene rol de administrador (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "No tenés permiso para esta acción",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/businesses/{slug}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rechaza un comercio con motivo opcional
         * @description Solo para administradores. Pasa approvalStatus a rejected, guarda el motivo opcional y envía un correo de aviso al dueño para que pueda corregir y reenviar.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["RejectBusinessBody"];
                };
            };
            responses: {
                /** @description Comercio rechazado */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminBusinessActionResponse"];
                    };
                };
                /** @description El motivo de rechazo no es válido (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description La cuenta no tiene rol de administrador (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "No tenés permiso para esta acción",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
         * @description Público, sin sesión (US-01). Trae 20 negocios por página por defecto y 100 como máximo. Una página fuera de rango devuelve data vacía, no un error. status es el estado en el momento de la consulta, en la zona horaria de la localidad: en pausa, "hoy no abro" y después el horario semanal, en ese orden (RN-01). category (US-03) es el slug de un rubro (los de GET /api/categories): devuelve solo los negocios de ese rubro, y un rubro que no existe da una lista vacía, no un error. locality es el slug de una localidad (los de GET /api/localities): devuelve solo los negocios de esa localidad, y una localidad que no existe da una lista vacía, no un error. q (US-02) es el texto a buscar, hasta 100 caracteres: busca en el nombre y en la descripción, sin distinguir mayúsculas ni tildes ("cafe" encuentra "Café"). Un q vacío cuenta como ausente, y se combina con category: devuelve los negocios que cumplen los dos. openNow (US-04) es true o false: con true devuelve solo los negocios con status.state open en el momento de la consulta; un negocio pausado o con "hoy no abro" nunca figura abierto (RN-01). Con false, o sin openNow, no filtra: no devuelve "solo los cerrados". Se combina con q y category. total y la paginación cuentan solo los negocios encontrados, y si no hay ninguno, data viene vacía. Orden (US-05): los negocios abiertos van primero y, dentro de cada grupo, los más cercanos al visitante. Sin lat y lng, los abiertos siguen primero y dentro de cada grupo el orden es por nombre. lat (-90 a 90) y lng (-180 a 180) (US-06) son la ubicación del visitante: van juntas, y mandar una sola da 400. Con ellas, cada negocio trae distanceMeters (metros en línea recta) y distanceFormatted, listo para mostrar ("350 m" por debajo de 1 km y "1,2 km" desde 1 km). Sin ellas, o si el negocio no tiene coordenadas, los dos vienen en null; un negocio sin coordenadas va después de los que tienen distancia de su grupo. Cada negocio trae su ubicación en lat y lng (US-07), para dibujar el pin en el mapa: las dos con valor o las dos en null si el dueño todavía no la marcó (US-18). No son la ubicación del visitante, que es lo que mandan lat y lng de la consulta.
         */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    limit?: number;
                    q?: string;
                    category?: string;
                    locality?: string;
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
        /**
         * Crea la ficha del negocio del dueño con sesión
         * @description Panel (US-15, US-16 y US-17). Con sesión del dueño. El slug se genera del nombre ("Panadería La Espiga" da panaderia-la-espiga) y, si ya existe, suma un número (panaderia-la-espiga-2); después nunca cambia (RN-05). La localidad la asigna el servidor: el MVP tiene una sola, Mantilla (D-65). El rubro va por su slug (categorySlug, de GET /api/categories). Cada dueño tiene un solo negocio en el MVP: si ya tiene uno, responde 409. El WhatsApp va en formato internacional (se limpian espacios, guiones y paréntesis) y el Instagram sin @ (si viene con @, se saca). Un canal con isPublic en false se guarda pero no sale en la ficha pública (RN-06). lat (-90 a 90) y lng (-180 a 180) son opcionales y van juntas para marcar la ubicación inicial en el mapa. La ficha nace en estado pending y aparece en el directorio público una vez aprobada por un administrador.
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
                    "application/json": components["schemas"]["CreateBusinessBody"];
                };
            };
            responses: {
                /** @description Ficha creada, como la ve el dueño */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnerBusiness"];
                    };
                };
                /** @description Los datos no son válidos, o el rubro no existe (VALIDATION_ERROR) */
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
                         *             "path": "body.description",
                         *             "message": "Demasiado grande: se esperaba que string tuviera <=80 caracteres"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description La cuenta no tiene rol de dueño ni administrador (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "No tenés permiso para esta acción",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description El dueño ya tiene un negocio (BUSINESS_ALREADY_EXISTS) */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "BUSINESS_ALREADY_EXISTS",
                         *         "message": "Ya tenés un negocio cargado",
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
    "/me/businesses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista los negocios del dueño con sesión
         * @description Panel (US-15). Con todos sus datos, incluidos los canales ocultos y su interruptor. Con la regla de un negocio por dueño (D-65) trae 0 o 1 elemento; una cuenta nueva, sin ficha, recibe data vacía y el panel le muestra el formulario de alta. Es paginada como el resto de las listas (D-25). lat y lng (US-18) son la ubicación guardada, o null si todavía no la marcó: el selector del panel arranca desde ahí.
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
                /** @description Una página con los negocios del dueño */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnerBusinessListResponse"];
                    };
                };
                /** @description page o limit no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description La cuenta no tiene rol de dueño ni administrador (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "No tenés permiso para esta acción",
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
    "/businesses/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Devuelve la ficha pública de un negocio
         * @description Público, sin sesión (US-08 y US-09). La web la muestra en /negocios/[slug] (D-29). Si el negocio no existe, responde 404 y la web muestra su página 404 (RF-08). Un slug mal escrito (con mayúsculas o tildes) también da 404: ningún negocio lo tiene. status es el estado en el momento de la consulta (RN-01), con la hora de cierre si está abierto y la próxima apertura si no, en UTC. schedule es el horario semanal en hora local de la localidad: siempre 7 días de lunes a domingo, con today para marcar el día de hoy. La web no calcula nada: muestra lo que devuelve la API. channels (US-16) trae solo los canales que el dueño dejó visibles: uno oculto no figura, y sin ninguno visible viene vacía (RN-06). Cada canal trae su url (US-10, D-67), lista para el botón: https://wa.me/<número sin +> con un mensaje inicial para WhatsApp y https://www.instagram.com/<usuario> para Instagram; value es el texto para mostrar. directionsUrl es el enlace de "Cómo llegar": Google Maps con las coordenadas del negocio como destino, o null si el negocio no tiene ubicación (US-18): en ese caso la web no muestra el botón. paymentMethods y offersDelivery (US-17) son los medios de pago y la entrega a domicilio que cargó el dueño.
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
        /**
         * Elimina el negocio del dueño (baja lógica)
         * @description Panel del dueño. Realiza una baja lógica (deletedAt) del negocio. Deja de aparecer en el directorio público, en la moderación y en /me/businesses, permitiendo al dueño crear un nuevo negocio.
         */
        delete: {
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
                /** @description Negocio eliminado */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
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
                /** @description El negocio es de otro dueño o la cuenta no tiene rol de dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        options?: never;
        head?: never;
        /**
         * Edita la ficha de un negocio del dueño
         * @description Panel (US-15, US-16 y US-17). Con sesión del dueño de ese negocio: sin sesión, 401; sobre el negocio de otro dueño, 403 (US-14). Se manda solo lo que cambia; el cuerpo tiene que traer al menos un dato. El slug no cambia aunque se edite el nombre (RN-05). description en null o vacía borra la descripción. En channels, un canal sin la clave queda como está y con null se borra; si se manda, value e isPublic van los dos. paymentMethods reemplaza la lista entera. lat (-90 a 90) y lng (-180 a 180) (US-18) son la ubicación del negocio, el pin del mapa público: van juntas, y mandar una sola da 400. Sin las claves la ubicación queda como está, y con las dos en null se borra. Si el negocio estaba rechazado (rejected), al editar vuelve a pending y limpia rejectionReason para una nueva revisión.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["UpdateBusinessBody"];
                };
            };
            responses: {
                /** @description Ficha actualizada, como la ve el dueño */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnerBusiness"];
                    };
                };
                /** @description Los datos no son válidos, no hay ningún dato para editar o el rubro no existe (VALIDATION_ERROR) */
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
                         *             "path": "body.channels.whatsapp.value",
                         *             "message": "Tiene que ser un número en formato internacional, por ejemplo +5493794123456"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        trace?: never;
    };
    "/businesses/{slug}/opening-hours": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Devuelve el horario semanal del negocio para el dueño
         * @description Panel (US-21). Con sesión del dueño de ese negocio. Devuelve los 7 días con sus turnos y el día local de hoy, con la misma forma que schedule en GET /api/businesses/:slug. Funciona cualquiera sea el estado de aprobación (pending, approved o rejected), para que el dueño pueda cargar o editar sus horarios antes de publicarse.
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
                /** @description Horario semanal actual del negocio */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WeeklySchedule"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        /**
         * Reemplaza el horario semanal del negocio
         * @description Panel (US-21 y US-22). Con sesión del dueño de ese negocio. Reemplaza el horario completo: se mandan siempre los 7 días, cada uno una sola vez y en cualquier orden, y lo que había antes se descarta. Un día sin turnos es un día cerrado (RN-03). Cada día admite hasta 2 turnos que no se superpongan: el fin es exclusivo, así que 08:00–12:00 y 12:00–16:00 valen. Las horas son locales de la localidad, en HH:mm. Un turno con fin menor o igual al inicio cruza la medianoche y pertenece al día en que empieza (RN-02): el de lunes 19:00–03:00 mantiene abierto el negocio el martes hasta las 03:00. "Copiar a todos los días" (US-22) lo resuelve el panel y guarda con esta misma ruta. Responde con el horario guardado, con la misma forma que GET /api/businesses/:slug/opening-hours. Guardar el horario no cambia la pausa ni "hoy no abro".
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["UpdateOpeningHoursBody"];
                };
            };
            responses: {
                /** @description Horario guardado, tal como lo ve la ficha pública */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WeeklySchedule"];
                    };
                };
                /** @description Faltan días, hay uno repetido, un día tiene más de 2 turnos o se superponen, o una hora no es HH:mm (VALIDATION_ERROR) */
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
                         *             "path": "body.days.0.shifts",
                         *             "message": "Los turnos de un mismo día no pueden superponerse"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses/{slug}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Devuelve cómo figura el negocio ahora, con su motivo
         * @description Panel (US-25). Con sesión del dueño de ese negocio. Es el mismo estado que ve el visitante en la ficha pública (RN-01: pausa, "hoy no abro" y después el horario semanal, en ese orden), con la hora de cierre si está abierto y la próxima apertura si no, en UTC. Suma reason, el motivo (los textos los pone el panel), e isPaused y closedToday, para saber qué botón mostrar: "Reactivar" o "Deshacer". isPaused y closedToday se informan aunque el otro tape el estado: un negocio pausado con "hoy no abro" marcado figura paused, con los dos en true.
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
                /** @description El estado actual con su motivo */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnerBusinessStatus"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
    "/businesses/{slug}/closed-today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Marca "hoy no abro"
         * @description Panel (US-23). Con sesión del dueño de ese negocio. No lleva cuerpo: el servidor guarda la fecha de hoy en la zona horaria de la localidad, no la que mande el navegador. Solo vale para esa fecha: al día siguiente el negocio vuelve solo a su horario normal, sin que el dueño haga nada. Repetir la petición deja el mismo resultado. Un negocio pausado puede marcarlo: sigue figurando pausado hasta que lo reactive. Responde con el estado nuevo, igual que GET /api/businesses/:slug/status.
         */
        put: {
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
                /** @description Marcado. El estado ahora figura closed_today (salvo que esté pausado) */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnerBusinessStatus"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        post?: never;
        /**
         * Quita "hoy no abro"
         * @description Panel (US-23, "deshacer"). Con sesión del dueño de ese negocio. Siempre responde 204, haya o no una marca de hoy: deshacer algo que ya no está no es un error. El panel pide el estado nuevo con GET /api/businesses/:slug/status.
         */
        delete: {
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
                /** @description "Hoy no abro" quitado */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses/{slug}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Pausa el negocio
         * @description Panel (US-24). Con sesión del dueño de ese negocio. No lleva cuerpo. Un negocio pausado nunca figura abierto, tenga el horario que tenga (RN-01), y no tiene próxima apertura: depende de cuándo lo reactive el dueño. La pausa no vence sola: dura hasta que se reactiva con DELETE. El horario cargado se conserva. Repetir la petición deja el mismo resultado. Responde con el estado nuevo, igual que GET /api/businesses/:slug/status.
         */
        put: {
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
                /** @description Pausado. El estado ahora figura paused */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnerBusinessStatus"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        post?: never;
        /**
         * Reactiva el negocio
         * @description Panel (US-24). Con sesión del dueño de ese negocio. Siempre responde 204, haya o no pausa. Después de reactivar, el negocio vuelve a figurar según "hoy no abro" y su horario. El panel pide el estado nuevo con GET /api/businesses/:slug/status.
         */
        delete: {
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
                /** @description Negocio reactivado */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses/{slug}/photo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Sube o reemplaza la foto del negocio
         * @description Panel (US-19). Con sesión del dueño de ese negocio. Es multipart/form-data con un solo campo, `photo`, que lleva el archivo. Acepta JPG, PNG y WebP de hasta 5 MB. El servidor no se fía del nombre ni del Content-Type que declara el cliente: mira los primeros bytes del archivo, así que un .exe renombrado a .jpg se rechaza. Si el negocio ya tenía foto, la reemplaza y borra la anterior. Responde con photoUrl, la URL pública de la foto nueva (en desarrollo es del propio servidor y en staging y producción es la de Supabase Storage, D-14); es la misma que después sale como photoUrl en la ficha pública y en GET /api/me/businesses.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": {
                        /**
                         * Format: binary
                         * @description La imagen: JPG, PNG o WebP de hasta 5 MB
                         */
                        photo: string;
                    };
                };
            };
            responses: {
                /** @description Foto guardada */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UploadPhotoResponse"];
                    };
                };
                /** @description No vino el archivo en el campo `photo`, o la petición no es multipart/form-data (PHOTO_REQUIRED); o el multipart está mal armado (INVALID_MULTIPART) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "PHOTO_REQUIRED",
                         *         "message": "Falta la foto: mandala en el campo \"photo\"",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description El negocio es de otro dueño (FORBIDDEN) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FORBIDDEN",
                         *         "message": "El negocio es de otro dueño",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description El archivo pesa más de 5 MB (FILE_TOO_LARGE) */
                413: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "FILE_TOO_LARGE",
                         *         "message": "La foto no puede pesar más de 5 MB",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description El archivo no es JPG, PNG ni WebP (UNSUPPORTED_MEDIA_TYPE) */
                415: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "UNSUPPORTED_MEDIA_TYPE",
                         *         "message": "La foto tiene que ser JPG, PNG o WebP",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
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
    "/localities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista las localidades disponibles en el directorio, paginadas
         * @description Público, sin sesión. Devuelve las localidades ordenadas por provincia y nombre, con sus coordenadas de referencia (lat y lng) y la cantidad de negocios activos (no pausados). El slug de cada localidad es el valor del parámetro locality de GET /api/businesses.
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
                /** @description Una página de localidades */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LocalityListResponse"];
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
    "/favorites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista los negocios guardados en favoritos por el usuario con sesión
         * @description Devuelve los negocios favoritos ordenados por fecha de guardado descendente (los más recientes primero), paginados con page y limit.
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
                /** @description Una página con los negocios favoritos del usuario */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["FavoriteListResponse"];
                    };
                };
                /** @description page o limit no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
        /**
         * Guarda un negocio en favoritos
         * @description Operación idempotente: si el negocio ya estaba guardado en favoritos, devuelve 201 con la fecha original sin duplicar el registro.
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
                    "application/json": components["schemas"]["AddFavoriteBody"];
                };
            };
            responses: {
                /** @description Negocio guardado en favoritos */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["FavoriteMutationResponse"];
                    };
                };
                /** @description Los datos enviados no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/favorites/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Quita un negocio de favoritos
         * @description Operación idempotente: responde 204 aunque el negocio no estuviera guardado. Si el negocio no existe, responde 404.
         */
        delete: {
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
                /** @description Negocio quitado de favoritos */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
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
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses/{slug}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista las reseñas públicas de un negocio
         * @description Público, sin sesión. Devuelve las reseñas paginadas ordenadas de la más reciente a la más antigua, junto con el promedio (ratingAverage) y total de calificaciones (ratingCount). El autor se muestra anonimizado en authorLabel.
         */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    limit?: number;
                };
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Una página con las reseñas del negocio */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReviewListResponse"];
                    };
                };
                /** @description page o limit no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
        /**
         * Crea o actualiza la reseña del usuario con sesión para un negocio
         * @description Un usuario puede dejar una única calificación por negocio: si ya tenía una, la actualiza. El dueño de un negocio no puede calificar su propio negocio (403 CANNOT_REVIEW_OWN_BUSINESS).
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["UpsertReviewBody"];
                };
            };
            responses: {
                /** @description Reseña creada o actualizada */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReviewItem"];
                    };
                };
                /** @description La calificación o el comentario no son válidos (VALIDATION_ERROR) */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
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
                /** @description No podés calificar tu propio negocio (CANNOT_REVIEW_OWN_BUSINESS) */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "error": {
                         *         "code": "CANNOT_REVIEW_OWN_BUSINESS",
                         *         "message": "No podés calificar tu propio negocio",
                         *         "details": []
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["ErrorResponse"];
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
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/businesses/{slug}/reviews/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtiene la reseña propia del usuario con sesión para un negocio
         * @description Devuelve la calificación del usuario actual para el negocio indicado, o `{ review: null }` si todavía no calificó. Si el negocio no existe, responde 404.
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
                /** @description Reseña propia del usuario o null si todavía no calificó */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OwnReviewResponse"];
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
        /**
         * Elimina la reseña propia del usuario en un negocio
         * @description Operación idempotente: responde 204 aunque el usuario no tuviera una reseña en ese negocio. Si el negocio no existe, responde 404.
         */
        delete: {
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
                /** @description Reseña eliminada */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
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
            /**
             * @description Nombre visible del usuario (opcional, hasta 80 caracteres)
             * @example Lucía Gómez
             */
            name?: string | null;
            /**
             * @description Rol de la cuenta: owner (por defecto) o customer. Nunca admin
             * @example owner
             * @enum {string}
             */
            role?: "owner" | "customer";
        };
        LoginBody: {
            /** @example duena@ejemplo.com */
            email: string;
            /** @example una-clave-segura */
            password: string;
        };
        RejectBusinessBody: {
            /**
             * @description Motivo opcional del rechazo, hasta 200 caracteres. Vacío o null se guarda como null
             * @example Falta completar los datos de contacto.
             */
            reason?: string | null;
        };
        CreateBusinessBody: {
            name: string;
            /**
             * @description Slug de un rubro de GET /api/categories
             * @example panaderia
             */
            categorySlug: string;
            /**
             * @description Slug de una localidad de GET /api/localities
             * @example mantilla
             */
            localitySlug?: string;
            /**
             * @description Hasta 80 caracteres (RF-16). null o vacía la deja sin descripción
             * @example Pan casero, facturas y tortas por encargo.
             */
            description?: string | null;
            /** @description Canales de contacto. Un canal sin la clave queda como está; con null se borra. Un canal con isPublic en false no sale en la API pública */
            channels?: {
                whatsapp?: {
                    /**
                     * @description Formato internacional con +
                     * @example +5493794123456
                     */
                    value: string;
                    /** @description Si se muestra en la ficha pública (RN-06) */
                    isPublic: boolean;
                } | null;
                instagram?: {
                    /**
                     * @description Usuario sin @
                     * @example laespiga
                     */
                    value: string;
                    /** @description Si se muestra en la ficha pública (RN-06) */
                    isPublic: boolean;
                } | null;
            };
            /** @default [] */
            paymentMethods: ("cash" | "transfer" | "card" | "mercado_pago")[];
            /** @default false */
            offersDelivery: boolean;
            /**
             * @description Latitud del negocio, de -90 a 90. Va junto con lng. Sin la clave o con null se crea sin ubicación
             * @example -28.7506
             */
            lat?: number | null;
            /**
             * @description Longitud del negocio, de -180 a 180. Va junto con lat
             * @example -58.6537
             */
            lng?: number | null;
        };
        UpdateBusinessBody: {
            name?: string;
            /**
             * @description Slug de un rubro de GET /api/categories
             * @example panaderia
             */
            categorySlug?: string;
            /**
             * @description Slug de una localidad de GET /api/localities
             * @example mantilla
             */
            localitySlug?: string;
            /**
             * @description Hasta 80 caracteres (RF-16). null o vacía la deja sin descripción
             * @example Pan casero, facturas y tortas por encargo.
             */
            description?: string | null;
            /** @description Canales de contacto. Un canal sin la clave queda como está; con null se borra. Un canal con isPublic en false no sale en la API pública */
            channels?: {
                whatsapp?: {
                    /**
                     * @description Formato internacional con +
                     * @example +5493794123456
                     */
                    value: string;
                    /** @description Si se muestra en la ficha pública (RN-06) */
                    isPublic: boolean;
                } | null;
                instagram?: {
                    /**
                     * @description Usuario sin @
                     * @example laespiga
                     */
                    value: string;
                    /** @description Si se muestra en la ficha pública (RN-06) */
                    isPublic: boolean;
                } | null;
            };
            paymentMethods?: ("cash" | "transfer" | "card" | "mercado_pago")[];
            offersDelivery?: boolean;
            /**
             * @description Latitud del negocio, de -90 a 90. Va junto con lng. Sin la clave no se toca; con null (y lng en null) se borra la ubicación
             * @example -28.7506
             */
            lat?: number | null;
            /**
             * @description Longitud del negocio, de -180 a 180. Va junto con lat
             * @example -58.6537
             */
            lng?: number | null;
        };
        /**
         * @example {
         *       "days": [
         *         {
         *           "dayOfWeek": 1,
         *           "shifts": [
         *             {
         *               "opensAt": "08:00",
         *               "closesAt": "12:00"
         *             },
         *             {
         *               "opensAt": "16:00",
         *               "closesAt": "20:00"
         *             }
         *           ]
         *         },
         *         {
         *           "dayOfWeek": 2,
         *           "shifts": [
         *             {
         *               "opensAt": "08:00",
         *               "closesAt": "12:00"
         *             },
         *             {
         *               "opensAt": "16:00",
         *               "closesAt": "20:00"
         *             }
         *           ]
         *         },
         *         {
         *           "dayOfWeek": 3,
         *           "shifts": [
         *             {
         *               "opensAt": "08:00",
         *               "closesAt": "12:00"
         *             },
         *             {
         *               "opensAt": "16:00",
         *               "closesAt": "20:00"
         *             }
         *           ]
         *         },
         *         {
         *           "dayOfWeek": 4,
         *           "shifts": [
         *             {
         *               "opensAt": "08:00",
         *               "closesAt": "12:00"
         *             },
         *             {
         *               "opensAt": "16:00",
         *               "closesAt": "20:00"
         *             }
         *           ]
         *         },
         *         {
         *           "dayOfWeek": 5,
         *           "shifts": [
         *             {
         *               "opensAt": "08:00",
         *               "closesAt": "12:00"
         *             },
         *             {
         *               "opensAt": "16:00",
         *               "closesAt": "20:00"
         *             }
         *           ]
         *         },
         *         {
         *           "dayOfWeek": 6,
         *           "shifts": [
         *             {
         *               "opensAt": "09:00",
         *               "closesAt": "13:00"
         *             }
         *           ]
         *         },
         *         {
         *           "dayOfWeek": 7,
         *           "shifts": []
         *         }
         *       ]
         *     }
         */
        UpdateOpeningHoursBody: {
            /** @description Los 7 días, en cualquier orden. Un día sin turnos es un día cerrado. Las horas son locales de la localidad, en HH:mm */
            days: {
                /** @description 1 es lunes y 7 es domingo */
                dayOfWeek: number;
                /** @description Hasta 2 turnos (RF-22). Vacía si ese día no abre (RN-03) */
                shifts: components["schemas"]["Shift"][];
            }[];
        };
        Shift: {
            opensAt: string;
            closesAt: string;
        };
        AddFavoriteBody: {
            /** @example panaderia-la-espiga */
            businessSlug: string;
        };
        UpsertReviewBody: {
            /**
             * @description Calificación entera entre 1 y 5 estrellas
             * @example 5
             */
            rating: number;
            /**
             * @description Comentario opcional de hasta 500 caracteres. Vacío o null deja la reseña sin texto
             * @example Excelente atención y productos frescos.
             */
            comment?: string | null;
        };
        RegisterResponse: {
            /** @example b3f1c2d4-0000-4000-8000-000000000000 */
            id: string;
            /**
             * Format: email
             * @example duena@ejemplo.com
             */
            email: string;
            /** @example Lucía Gómez */
            name: string | null;
            /**
             * @example owner
             * @enum {string}
             */
            role: "owner" | "admin" | "customer";
        };
        SessionUser: {
            /** @example b3f1c2d4-0000-4000-8000-000000000000 */
            id: string;
            /**
             * Format: email
             * @example duena@ejemplo.com
             */
            email: string;
            /** @example Lucía Gómez */
            name: string | null;
            /**
             * @example owner
             * @enum {string}
             */
            role: "owner" | "admin" | "customer";
        };
        AdminBusinessListResponse: {
            data: components["schemas"]["AdminBusinessItem"][];
        };
        /**
         * @example {
         *       "slug": "panaderia-la-espiga",
         *       "name": "Panadería La Espiga",
         *       "description": "Pan casero, facturas y tortas por encargo.",
         *       "photoUrl": null,
         *       "approvalStatus": "pending",
         *       "rejectionReason": null,
         *       "createdAt": "2026-12-08T11:00:00.000Z",
         *       "lat": -28.7506,
         *       "lng": -58.6537,
         *       "offersDelivery": true,
         *       "paymentMethods": [
         *         "cash",
         *         "transfer"
         *       ],
         *       "contactChannels": [
         *         {
         *           "type": "whatsapp",
         *           "value": "+5493794123456",
         *           "isPublic": true
         *         },
         *         {
         *           "type": "instagram",
         *           "value": "laespiga.ctes",
         *           "isPublic": false
         *         }
         *       ],
         *       "category": {
         *         "slug": "panaderia",
         *         "name": "Panadería"
         *       },
         *       "locality": {
         *         "slug": "mantilla",
         *         "name": "Mantilla",
         *         "province": "Corrientes"
         *       },
         *       "owner": {
         *         "email": "owner1@example.com",
         *         "name": "Juan Pérez"
         *       }
         *     }
         */
        AdminBusinessItem: {
            slug: string;
            name: string;
            description: string | null;
            photoUrl: string | null;
            /** @enum {string} */
            approvalStatus: "pending" | "approved" | "rejected";
            rejectionReason: string | null;
            /** Format: date-time */
            createdAt: string;
            lat: number | null;
            lng: number | null;
            offersDelivery: boolean;
            paymentMethods: ("cash" | "transfer" | "card" | "mercado_pago")[];
            contactChannels: {
                /** @enum {string} */
                type: "whatsapp" | "instagram";
                value: string;
                isPublic: boolean;
            }[];
            category: {
                slug: string;
                name: string;
            };
            locality: {
                slug: string;
                name: string;
                province: string;
            };
            owner: {
                /** Format: email */
                email: string;
                name: string | null;
            };
        };
        AdminBusinessActionResponse: {
            business: components["schemas"]["AdminBusinessItem"];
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
         *           "locality": {
         *             "slug": "mantilla",
         *             "name": "Mantilla",
         *             "province": "Corrientes"
         *           },
         *           "photoUrl": null,
         *           "status": {
         *             "state": "paused",
         *             "closesAt": null,
         *             "nextOpeningAt": null
         *           },
         *           "lat": -28.7597,
         *           "lng": -58.6555,
         *           "distanceMeters": null,
         *           "distanceFormatted": null,
         *           "offersDelivery": false,
         *           "ratingAverage": null,
         *           "ratingCount": 0
         *         },
         *         {
         *           "slug": "kiosco-la-esquina",
         *           "name": "Kiosco La Esquina",
         *           "category": {
         *             "slug": "kiosco",
         *             "name": "Kiosco"
         *           },
         *           "locality": {
         *             "slug": "mantilla",
         *             "name": "Mantilla",
         *             "province": "Corrientes"
         *           },
         *           "photoUrl": null,
         *           "status": {
         *             "state": "open",
         *             "closesAt": "2026-11-18T02:30:00.000Z",
         *             "nextOpeningAt": null
         *           },
         *           "lat": -28.7523,
         *           "lng": -58.662,
         *           "distanceMeters": null,
         *           "distanceFormatted": null,
         *           "offersDelivery": true,
         *           "ratingAverage": 4.5,
         *           "ratingCount": 2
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
            locality: {
                slug: string;
                name: string;
                province: string;
            };
            photoUrl: string | null;
            status: components["schemas"]["BusinessStatus"];
            /** @description Latitud del negocio, de -90 a 90. null si el dueño no marcó su ubicación */
            lat: number | null;
            /** @description Longitud del negocio, de -180 a 180. null si el dueño no marcó su ubicación */
            lng: number | null;
            /** @description Distancia en línea recta, en metros, desde la ubicación del visitante. null si no mandó lat y lng, o si el negocio no tiene coordenadas */
            distanceMeters: number | null;
            /** @description La misma distancia lista para mostrar: "350 m" por debajo de 1 km y "1,2 km" desde 1 km. null cuando distanceMeters es null */
            distanceFormatted: string | null;
            /** @description Si hace entregas a domicilio */
            offersDelivery: boolean;
            /** @description Promedio de calificaciones redondeado a 1 decimal, o null si no tiene reseñas */
            ratingAverage: number | null;
            /** @description Cantidad total de calificaciones recibidas */
            ratingCount: number;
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
         *       "locality": {
         *         "slug": "mantilla",
         *         "name": "Mantilla",
         *         "province": "Corrientes"
         *       },
         *       "photoUrl": null,
         *       "channels": {
         *         "whatsapp": {
         *           "value": "+5493794123456",
         *           "isPublic": true
         *         },
         *         "instagram": {
         *           "value": "laespiga",
         *           "isPublic": false
         *         }
         *       },
         *       "paymentMethods": [
         *         "cash",
         *         "transfer"
         *       ],
         *       "offersDelivery": true,
         *       "isPaused": false,
         *       "approvalStatus": "approved",
         *       "rejectionReason": null,
         *       "lat": -28.7506,
         *       "lng": -58.6537,
         *       "ratingAverage": 4.5,
         *       "ratingCount": 2
         *     }
         */
        OwnerBusiness: {
            /** @description Nunca cambia, aunque se edite el nombre (RN-05) */
            slug: string;
            name: string;
            description: string | null;
            category: {
                slug: string;
                name: string;
            };
            locality: {
                slug: string;
                name: string;
                province: string;
            };
            photoUrl: string | null;
            channels: {
                whatsapp: components["schemas"]["OwnerContactChannel"] | null;
                instagram: components["schemas"]["OwnerContactChannel"] | null;
            };
            paymentMethods: ("cash" | "transfer" | "card" | "mercado_pago")[];
            offersDelivery: boolean;
            isPaused: boolean;
            /**
             * @description Estado de moderación del negocio: pending (en revisión), approved (visible al público) o rejected (rechazado)
             * @enum {string}
             */
            approvalStatus: "pending" | "approved" | "rejected";
            /** @description Motivo del rechazo cargado por el administrador, o null */
            rejectionReason: string | null;
            lat: number | null;
            lng: number | null;
            /** @description Promedio de calificaciones redondeado a 1 decimal, o null si no tiene reseñas */
            ratingAverage: number | null;
            /** @description Cantidad total de calificaciones recibidas */
            ratingCount: number;
        };
        OwnerContactChannel: {
            value: string;
            isPublic: boolean;
        };
        OwnerBusinessListResponse: {
            data: components["schemas"]["OwnerBusiness"][];
            page: number;
            limit: number;
            total: number;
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
         *       "locality": {
         *         "slug": "mantilla",
         *         "name": "Mantilla",
         *         "province": "Corrientes"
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
         *       },
         *       "channels": [
         *         {
         *           "type": "whatsapp",
         *           "value": "+5493794123456",
         *           "url": "https://wa.me/5493794123456?text=Hola%2C%20vi%20tu%20negocio%20en%20Ac%C3%A1N%C3%B3mas%20y%20quiero%20hacerte%20una%20consulta."
         *         },
         *         {
         *           "type": "instagram",
         *           "value": "laespiga.ctes",
         *           "url": "https://www.instagram.com/laespiga.ctes"
         *         }
         *       ],
         *       "directionsUrl": "https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537",
         *       "paymentMethods": [
         *         "cash",
         *         "transfer"
         *       ],
         *       "offersDelivery": true,
         *       "ratingAverage": 4.5,
         *       "ratingCount": 2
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
            locality: {
                slug: string;
                name: string;
                province: string;
            };
            photoUrl: string | null;
            status: components["schemas"]["BusinessStatus"];
            schedule: components["schemas"]["WeeklySchedule"];
            /** @description Solo los canales que el dueño dejó visibles (US-16). Vacía si no hay ninguno */
            channels: components["schemas"]["ContactChannel"][];
            /** @description Enlace de "Cómo llegar" (US-10): Google Maps con las coordenadas del negocio como destino. null si el negocio no tiene ubicación cargada (US-18) */
            directionsUrl: string | null;
            /** @description Medios de pago que acepta (US-17). Vacía si no cargó ninguno */
            paymentMethods: ("cash" | "transfer" | "card" | "mercado_pago")[];
            /** @description Si hace entregas a domicilio (US-17) */
            offersDelivery: boolean;
            /** @description Promedio de calificaciones redondeado a 1 decimal, o null si no tiene reseñas */
            ratingAverage: number | null;
            /** @description Cantidad total de calificaciones recibidas */
            ratingCount: number;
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
            shifts: components["schemas"]["ShiftOutput"][];
        };
        ContactChannel: {
            /** @enum {string} */
            type: "whatsapp" | "instagram";
            /** @description Para mostrar. whatsapp: número en formato internacional con + (+5493794123456) · instagram: usuario sin @ */
            value: string;
            /**
             * Format: uri
             * @description Enlace del botón. whatsapp: https://wa.me/<número sin +> con un mensaje inicial · instagram: https://www.instagram.com/<usuario>
             */
            url: string;
        };
        /**
         * @example {
         *       "state": "open",
         *       "reason": "within_hours",
         *       "closesAt": "2026-11-17T23:00:00.000Z",
         *       "nextOpeningAt": null,
         *       "isPaused": false,
         *       "closedToday": false
         *     }
         */
        OwnerBusinessStatus: {
            /**
             * @description open: abierto · closed: cerrado · closed_today: hoy no abre · paused: pausado
             * @enum {string}
             */
            state: "open" | "closed" | "closed_today" | "paused";
            /** @description Cuándo cierra. Solo con state open; en el resto, null */
            closesAt: string | null;
            /** @description Cuándo vuelve a abrir. Con state open, o si no tiene turnos cargados, null */
            nextOpeningAt: string | null;
            /**
             * @description Por qué figura así. within_hours: abierto, dentro de un turno · outside_hours: cerrado, fuera de sus turnos · no_hours: cerrado, sin horario cargado · closed_today: marcó "hoy no abro" · paused: pausado
             * @enum {string}
             */
            reason: "within_hours" | "outside_hours" | "no_hours" | "closed_today" | "paused";
            /** @description Si el dueño pausó el negocio (US-24) */
            isPaused: boolean;
            /** @description Si marcó "hoy no abro" para la fecha de hoy en la localidad (US-23). Al cambiar el día vuelve a false sola */
            closedToday: boolean;
        };
        UploadPhotoResponse: {
            /**
             * Format: uri
             * @description URL pública de la foto guardada. Cambia en cada subida, así el navegador no muestra la anterior
             * @example http://localhost:3000/uploads/businesses/panaderia-la-espiga/1f0c6c2e.jpg
             */
            photoUrl: string;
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
        /**
         * @example {
         *       "data": [
         *         {
         *           "slug": "bella-vista",
         *           "name": "Bella Vista",
         *           "province": "Corrientes",
         *           "lat": -28.5082,
         *           "lng": -59.0445,
         *           "businessCount": 3
         *         },
         *         {
         *           "slug": "corrientes-capital",
         *           "name": "Corrientes Capital",
         *           "province": "Corrientes",
         *           "lat": -27.4692,
         *           "lng": -58.8306,
         *           "businessCount": 4
         *         }
         *       ],
         *       "page": 1,
         *       "limit": 2,
         *       "total": 4
         *     }
         */
        LocalityListResponse: {
            data: components["schemas"]["Locality"][];
            page: number;
            limit: number;
            /** @description Localidades que hay cargadas */
            total: number;
        };
        Locality: {
            slug: string;
            name: string;
            province: string;
            /** @description Latitud de referencia de la localidad, de -90 a 90 */
            lat: number;
            /** @description Longitud de referencia de la localidad, de -180 a 180 */
            lng: number;
            /** @description Cantidad de negocios activos (no pausados) en la localidad */
            businessCount: number;
        };
        /**
         * @example {
         *       "data": [
         *         {
         *           "slug": "panaderia-la-espiga",
         *           "name": "Panadería La Espiga",
         *           "category": {
         *             "slug": "panaderia",
         *             "name": "Panadería"
         *           },
         *           "locality": {
         *             "slug": "mantilla",
         *             "name": "Mantilla",
         *             "province": "Corrientes"
         *           },
         *           "photoUrl": null,
         *           "status": {
         *             "state": "open",
         *             "closesAt": "2026-11-17T16:00:00.000Z",
         *             "nextOpeningAt": null
         *           },
         *           "offersDelivery": false,
         *           "ratingAverage": 4.5,
         *           "ratingCount": 2,
         *           "savedAt": "2026-11-17T13:00:00.000Z"
         *         }
         *       ],
         *       "page": 1,
         *       "limit": 20,
         *       "total": 1
         *     }
         */
        FavoriteListResponse: {
            data: components["schemas"]["FavoriteItem"][];
            page: number;
            limit: number;
            /** @description Cantidad total de favoritos del usuario */
            total: number;
        };
        FavoriteItem: {
            slug: string;
            name: string;
            category: {
                slug: string;
                name: string;
            };
            locality: {
                slug: string;
                name: string;
                province: string;
            };
            photoUrl: string | null;
            status: components["schemas"]["BusinessStatus"];
            offersDelivery: boolean;
            ratingAverage: number | null;
            ratingCount: number;
            /**
             * Format: date-time
             * @description Momento en que el usuario guardó el negocio en favoritos (ISO 8601 UTC)
             */
            savedAt: string;
        };
        FavoriteMutationResponse: {
            /** @example panaderia-la-espiga */
            businessSlug: string;
            /**
             * Format: date-time
             * @example 2026-11-17T13:00:00.000Z
             */
            createdAt: string;
        };
        /**
         * @example {
         *       "data": [
         *         {
         *           "id": "0195f1c2-0000-7000-8000-000000000001",
         *           "rating": 5,
         *           "comment": "Excelente pan casero y muy buena atención.",
         *           "authorLabel": "Lucía Gómez",
         *           "createdAt": "2026-11-17T13:00:00.000Z",
         *           "updatedAt": "2026-11-17T13:00:00.000Z"
         *         }
         *       ],
         *       "page": 1,
         *       "limit": 20,
         *       "total": 1,
         *       "ratingAverage": 5,
         *       "ratingCount": 1
         *     }
         */
        ReviewListResponse: {
            data: components["schemas"]["ReviewItem"][];
            page: number;
            limit: number;
            /** @description Cantidad total de reseñas del negocio */
            total: number;
            /** @description Promedio redondeado a 1 decimal, o null si no hay reseñas */
            ratingAverage: number | null;
            /** @description Cantidad total de calificaciones */
            ratingCount: number;
        };
        ReviewItem: {
            /** @example 0195f1c2-0000-7000-8000-000000000001 */
            id: string;
            /** @example 5 */
            rating: number;
            /** @example Excelente atención y productos frescos. */
            comment: string | null;
            /**
             * @description Nombre visible del autor, o "Vecino" si no cargó nombre
             * @example Lucía Gómez
             */
            authorLabel: string;
            /**
             * Format: date-time
             * @example 2026-11-17T13:00:00.000Z
             */
            createdAt: string;
            /**
             * Format: date-time
             * @example 2026-11-17T13:00:00.000Z
             */
            updatedAt: string;
        };
        /**
         * @example {
         *       "review": {
         *         "id": "0195f1c2-0000-7000-8000-000000000001",
         *         "rating": 5,
         *         "comment": "Excelente atención y productos frescos.",
         *         "authorLabel": "Lucía Gómez",
         *         "createdAt": "2026-11-17T13:00:00.000Z",
         *         "updatedAt": "2026-11-17T13:00:00.000Z"
         *       }
         *     }
         */
        OwnReviewResponse: {
            review: components["schemas"]["ReviewItem"] | null;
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
        ShiftOutput: {
            opensAt: string;
            closesAt: string;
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
