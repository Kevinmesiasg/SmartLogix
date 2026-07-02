package com.smartlogix.shipment.controller;

import com.smartlogix.shipment.domain.ShipmentStatus;
import com.smartlogix.shipment.dto.CreateShipmentRequest;
import com.smartlogix.shipment.dto.ShipmentResponse;
import com.smartlogix.shipment.security.JwtAuthenticatedUser;
import com.smartlogix.shipment.service.ShipmentService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @PostMapping
    public ShipmentResponse createShipment(
            @Valid @RequestBody CreateShipmentRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorizationHeader
    ) {
        JwtAuthenticatedUser currentUser = currentUser();

        if (!currentUser.isAdmin() && !currentUser.userId().equals(request.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puedes crear envios para otro usuario.");
        }

        return shipmentService.createShipment(request, authorizationHeader);
    }

    @GetMapping
    public List<ShipmentResponse> listShipments() {
        JwtAuthenticatedUser currentUser = currentUser();

        if (currentUser.isAdmin()) {
            return shipmentService.getShipments();
        }

        return shipmentService.getShipmentsByUserId(currentUser.userId());
    }

    @GetMapping("/{trackingCode}")
    public ShipmentResponse findByTrackingCode(@PathVariable String trackingCode) {
        JwtAuthenticatedUser currentUser = currentUser();

        if (currentUser.isAdmin()) {
            return shipmentService.getByTrackingCode(trackingCode);
        }

        return shipmentService.getByTrackingCodeForUser(trackingCode, currentUser.userId());
    }

    @PatchMapping("/{trackingCode}/status")
    public ShipmentResponse updateStatus(
            @PathVariable String trackingCode,
            @RequestParam ShipmentStatus value) {
        return shipmentService.updateStatus(trackingCode, value);
    }

    @DeleteMapping("/{trackingCode}")
    public ResponseEntity<Void> deleteShipment(@PathVariable String trackingCode) {
        shipmentService.deleteShipment(trackingCode);
        return ResponseEntity.noContent().build();
    }

    private JwtAuthenticatedUser currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (JwtAuthenticatedUser) authentication.getPrincipal();
    }
}
