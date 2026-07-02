package com.smartlogix.order.client;

import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class ShipmentClient {

    private final RestTemplate restTemplate;
    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;

    public ShipmentClient(RestTemplate restTemplate, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.restTemplate = restTemplate;
        this.circuitBreakerFactory = circuitBreakerFactory;
    }

    public ShipmentResponse requestShipment(ShipmentRequest request, String authorizationHeader) {
        return circuitBreakerFactory.create("shipmentService").run(
                () -> {
                    ResponseEntity<ShipmentResponse> response = restTemplate.exchange(
                            "http://shipment-service/api/shipments",
                            HttpMethod.POST,
                            new HttpEntity<>(request, headers(authorizationHeader)),
                            ShipmentResponse.class
                    );
                    return response.getBody();
                },
                throwable -> fallbackResponse(request)
        );
    }

    private HttpHeaders headers(String authorizationHeader) {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.AUTHORIZATION, authorizationHeader);
        return headers;
    }

    private ShipmentResponse fallbackResponse(ShipmentRequest request) {
        return new ShipmentResponse(
                null,
                request.orderNumber(),
                "NO_CARRIER",
                "NO_ROUTE",
                null,
                "PENDING_MANUAL_ASSIGNMENT"
        );
    }
}
