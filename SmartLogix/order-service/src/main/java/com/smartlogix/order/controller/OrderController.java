package com.smartlogix.order.controller;

import com.smartlogix.order.dto.CreateOrderRequest;
import com.smartlogix.order.dto.OrderResponse;
import com.smartlogix.order.security.JwtAuthenticatedUser;
import com.smartlogix.order.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderResponse createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            @RequestHeader("Authorization") String authorizationHeader
    ) {
        JwtAuthenticatedUser currentUser = currentUser();

        if (!currentUser.isAdmin() && !currentUser.userId().equals(request.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puedes crear ordenes para otro usuario.");
        }

        return orderService.createOrder(request, authorizationHeader);
    }

    @GetMapping
    public List<OrderResponse> listOrders() {
        JwtAuthenticatedUser currentUser = currentUser();

        if (currentUser.isAdmin()) {
            return orderService.getOrders();
        }

        return orderService.getOrdersByUserId(currentUser.userId());
    }

    @GetMapping("/{orderNumber}")
    public OrderResponse findByOrderNumber(@PathVariable String orderNumber) {
        JwtAuthenticatedUser currentUser = currentUser();

        if (currentUser.isAdmin()) {
            return orderService.getOrderByNumber(orderNumber);
        }

        return orderService.getOrderByNumberForUser(orderNumber, currentUser.userId());
    }

    private JwtAuthenticatedUser currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (JwtAuthenticatedUser) authentication.getPrincipal();
    }
}
