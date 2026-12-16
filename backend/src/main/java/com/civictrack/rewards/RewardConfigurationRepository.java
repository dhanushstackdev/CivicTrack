package com.civictrack.rewards;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RewardConfigurationRepository extends JpaRepository<RewardConfiguration, Long> {
    Optional<RewardConfiguration> findByActionType(String actionType);
}
