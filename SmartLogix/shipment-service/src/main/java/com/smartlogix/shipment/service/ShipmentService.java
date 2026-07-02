package com.smartlogix.shipment.service;

import com.smartlogix.shipment.domain.Shipment;
import com.smartlogix.shipment.domain.ShipmentStatus;
import com.smartlogix.shipment.dto.CreateShipmentRequest;
import com.smartlogix.shipment.dto.ShipmentResponse;
import com.smartlogix.shipment.exception.ShipmentNotFoundException;
import com.smartlogix.shipment.factory.ShipmentPlan;
import com.smartlogix.shipment.factory.ShipmentPlanFactory;
import com.smartlogix.shipment.factory.ShipmentPlanFactoryResolver;
import com.smartlogix.shipment.repository.ShipmentRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.web.client.RestTemplate;

@Service
@Transactional
public class ShipmentService {

    private final ShipmentRepository repository;
    private final ShipmentPlanFactoryResolver planFactoryResolver;
    private final RestTemplate restTemplate;

    public ShipmentService(
            ShipmentRepository repository,
            ShipmentPlanFactoryResolver planFactoryResolver
    ) {
        this.repository = repository;
        this.planFactoryResolver = planFactoryResolver;
        this.restTemplate = new RestTemplate();
    }

    public ShipmentResponse createShipment(CreateShipmentRequest request, String authorizationHeader) {
        String destinationAddress = request.destinationAddress().trim();
        String normalizedAddress = destinationAddress.toLowerCase(Locale.ROOT);
        ShipmentPlanFactory planFactory = planFactoryResolver.resolve(normalizedAddress);
        ShipmentPlan shipmentPlan = planFactory.createPlan(normalizedAddress);

        Shipment shipment = new Shipment();
        shipment.setUserId(request.userId());
        shipment.setOrderNumber(request.orderNumber().trim().toUpperCase());
        shipment.setDestinationAddress(destinationAddress);
        shipment.setTotalUnits(request.totalUnits());
        shipment.setCarrier(shipmentPlan.carrier());
        shipment.setRouteCode(shipmentPlan.routeCode());
        shipment.setEstimatedDeliveryDate(LocalDate.now().plusDays(shipmentPlan.estimatedDeliveryDays()));
        shipment.setStatus(ShipmentStatus.PLANNED);
        shipment.setTrackingCode("SLX-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());

        Shipment savedShipment = repository.save(shipment);

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set(HttpHeaders.AUTHORIZATION, authorizationHeader);

            restTemplate.exchange(
                    "http://auth-service:8084/api/users/" + request.userId() + "/add-point",
                    HttpMethod.PUT,
                    new HttpEntity<>(headers),
                    Void.class
            );
        } catch (Exception e) {
            System.out.println("No se pudo sumar punto al usuario " + request.userId() + ": " + e.getMessage());
        }

        return toResponse(savedShipment);
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getShipments() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getShipmentsByUserId(Long userId) {
        return repository.findByUserId(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getByTrackingCode(String trackingCode) {
        Shipment shipment = repository.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ShipmentNotFoundException("No existe el envio " + trackingCode));
        return toResponse(shipment);
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getByTrackingCodeForUser(String trackingCode, Long userId) {
        Shipment shipment = repository.findByTrackingCodeAndUserId(trackingCode.trim().toUpperCase(), userId)
                .orElseThrow(() -> new ShipmentNotFoundException("No existe el envio " + trackingCode));
        return toResponse(shipment);
    }

    public void deleteShipment(String trackingCode) {
        Shipment shipment = repository.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ShipmentNotFoundException("No existe el envio " + trackingCode));
        repository.delete(shipment);
    }

    public ShipmentResponse updateStatus(String trackingCode, ShipmentStatus status) {
        Shipment shipment = repository.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ShipmentNotFoundException("No existe el envio " + trackingCode));
        shipment.setStatus(status);
        return toResponse(repository.save(shipment));
    }

    private ShipmentResponse toResponse(Shipment shipment) {
        return new ShipmentResponse(
                shipment.getTrackingCode(),
                shipment.getOrderNumber(),
                shipment.getCarrier(),
                shipment.getRouteCode(),
                shipment.getEstimatedDeliveryDate(),
                shipment.getStatus(),
                shipment.getCreatedAt()
        );
    }
}