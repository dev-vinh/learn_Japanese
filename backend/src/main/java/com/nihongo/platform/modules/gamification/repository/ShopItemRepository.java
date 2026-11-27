package com.nihongo.platform.modules.gamification.repository;

import com.nihongo.platform.modules.gamification.entity.ShopItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopItemRepository extends JpaRepository<ShopItem, Long> {
    List<ShopItem> findByActiveTrueOrderByIdAsc();
}
