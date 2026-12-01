package com.fridge.tracker.repository;

import com.fridge.tracker.entity.Fridge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FridgeRepository extends JpaRepository<Fridge, Long> {
    List<Fridge> findByLocationContainingIgnoreCase(String location);
    Optional<Fridge> findByNameIgnoreCase(String name);
}
