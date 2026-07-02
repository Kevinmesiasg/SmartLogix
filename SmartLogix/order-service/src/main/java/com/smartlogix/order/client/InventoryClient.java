package com.smartlogix.order.client;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
public class InventoryClient {

    private final RestTemplate restTemplate;

    public InventoryClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public InventoryAvailabilityResponse checkAvailability(String sku, int quantity, String authorizationHeader) {
        ResponseEntity<InventoryAvailabilityResponse> response = restTemplate.exchange(
                "http://inventory-service/api/inventory/items/{sku}/availability?quantity={quantity}",
                HttpMethod.GET,
                new HttpEntity<>(headers(authorizationHeader)),
                InventoryAvailabilityResponse.class,
                sku,
                quantity
        );
        return response.getBody();
    }

    public void reserve(String sku, int quantity, String authorizationHeader) {
        try {
            restTemplate.exchange(
                    "http://inventory-service/api/inventory/items/{sku}/reserve?quantity={quantity}",
                    HttpMethod.POST,
                    new HttpEntity<>(headers(authorizationHeader)),
                    Object.class,
                    sku,
                    quantity
            );
        } catch (RestClientException ex) {
            throw new InventoryClientException("No fue posible reservar stock para " + sku, ex);
        }
    }

    public void release(String sku, int quantity, String authorizationHeader) {
        try {
            restTemplate.exchange(
                    "http://inventory-service/api/inventory/items/{sku}/release?quantity={quantity}",
                    HttpMethod.POST,
                    new HttpEntity<>(headers(authorizationHeader)),
                    Object.class,
                    sku,
                    quantity
            );
        } catch (RestClientException ex) {
            throw new InventoryClientException("No fue posible liberar stock para " + sku, ex);
        }
    }

    private HttpHeaders headers(String authorizationHeader) {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.AUTHORIZATION, authorizationHeader);
        return headers;
    }
}
