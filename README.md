# SmartLogix - Entregable Parcial 3

Este paquete contiene la documentación y los componentes del proyecto SmartLogix para la Evaluación Parcial 3: Integración de arquitectura de microservicios.

## Estructura

- `01_Documentacion`: diagrama de arquitectura, persistencia, ejemplos API REST e informe de pruebas unitarias.
- `02_Frontend/front`: componente frontend React/Vite.
- `03_Backend`: microservicios Spring Boot, API Gateway, Discovery Service y docker-compose.
- `repositorios.txt`: archivo para completar con los enlaces a GitHub.

## Ejecución con Docker

```bash
cd 03_Backend
docker compose up --build
```

## Accesos principales

- Frontend: según puerto publicado en Docker/Nginx.
- API Gateway: http://localhost:8080
- Eureka: http://localhost:8761
- H2 Inventory: http://localhost:8081/h2-console
- H2 Orders: http://localhost:8082/h2-console
- H2 Shipments: http://localhost:8083/h2-console
- H2 Auth: http://localhost:8084/h2-console

## Datos H2

Driver: `org.h2.Driver`
Usuario: `sa`
Contraseña: vacía

Ejemplo JDBC URL para inventario en Docker:

```text
jdbc:h2:file:/app/data/inventorydb
```
