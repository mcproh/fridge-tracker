package com.fridge.tracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fridges")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Fridge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Название, например "Кухонный", "Морозилка", "Дачный" */
    @NotBlank
    @Column(nullable = false, unique = true)
    private String name;

    /** Где стоит, например "Кухня", "Дача" */
    private String location;

    @OneToMany(mappedBy = "fridge", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Product> products = new ArrayList<>();
}
