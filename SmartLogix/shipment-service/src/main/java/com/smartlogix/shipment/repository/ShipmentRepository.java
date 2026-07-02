package com.smartlogix.shipment.repository;

import com.smartlogix.shipment.domain.Shipment;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByTrackingCode(String trackingCode);

    List<Shipment> findByUserId(Long userId);

    Optional<Shipment> findByTrackingCodeAndUserId(String trackingCode, Long userId);
}
