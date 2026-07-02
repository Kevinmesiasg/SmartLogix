# SmartLogix con base de datos H2 para entrega

Esta versión fue ajustada para usar H2 en lugar de PostgreSQL en los microservicios:

- auth-service: `jdbc:h2:file:./data/authdb`
- inventory-service: `jdbc:h2:file:./data/inventorydb`
- order-service: `jdbc:h2:file:./data/orderdb`
- shipment-service: `jdbc:h2:file:./data/shipmentdb`

## Cómo levantarlo

Desde la carpeta `SmartLogix`:

```bash
docker compose down -v
docker compose build --no-cache
docker compose up
```

> Importante: `down -v` borra los datos guardados en los volúmenes H2. Para conservar datos, usa solo `docker compose down`.

## Consolas H2

Cuando el sistema esté arriba, puedes entrar a:

- Auth: http://localhost:8084/h2-console
- Inventory: http://localhost:8081/h2-console
- Orders: http://localhost:8082/h2-console
- Shipments: http://localhost:8083/h2-console

Datos de conexión en cada consola:

- Driver Class: `org.h2.Driver`
- User Name: `sa`
- Password: dejar vacío

JDBC URL según servicio:

- Auth: `jdbc:h2:file:./data/authdb`
- Inventory: `jdbc:h2:file:./data/inventorydb`
- Orders: `jdbc:h2:file:./data/orderdb`
- Shipments: `jdbc:h2:file:./data/shipmentdb`

## Usuarios de prueba

El auth-service mantiene la carga inicial:

- admin / admin123
- usuario / user123
- bodeguero / bodega123
