package com.amrane.site_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryCalculationResponseDTO {
    private String wilayaCode;
    private List<Long> productIds;
    private List<Long> packIds;
    private BigDecimal totalDeliveryCost;
    private Integer estimationMinDays;
    private Integer estimationMaxDays;
}
