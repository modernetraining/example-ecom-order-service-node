# example-ecom-order-service

Order orchestration service. Validates orders through fraud detection, persists to SQLite via Sequelize 5, and publishes OrderCreatedEvent to RabbitMQ.

## API

- `POST /api/orders` - Create an order (body: `{ customerId, items: [{ productId, quantity }] }`)
- `GET /api/orders/:id` - Get order by orderId
- `GET /actuator/health` - Health check

## Order Flow

1. Validate request
2. Call fraud-detection-service for fraud check
3. If allowed, save order to database
4. Publish OrderCreatedEvent to RabbitMQ
5. Return order details

## Running

```bash
npm start     # Starts on port 3082
npm test
```
