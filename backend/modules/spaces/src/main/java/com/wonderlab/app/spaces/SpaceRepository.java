
package com.wonderlab.app.spaces;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SpaceRepository {

    Space save(Space space);

    Optional<Space> findById(UUID id);

    List<Space> findAllActiveOrderByUpdatedAtDesc();

    List<Space> findAll();
}
