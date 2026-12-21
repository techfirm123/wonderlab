
package com.wonderlab.app.persistence.spaces;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.wonderlab.app.spaces.Space;
import com.wonderlab.app.spaces.SpaceRepository;
import com.wonderlab.app.spaces.SpaceStatus;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class SQLiteSpaceRepository implements SpaceRepository {

    private static final String SELECT_COLUMNS = """
        id,
        name,
        description,
        status,
        created_at,
        updated_at
        """;

    private static final RowMapper<Space> SPACE_ROW_MAPPER =
        SQLiteSpaceRepository::mapSpace;

    private final JdbcTemplate jdbcTemplate;

    public SQLiteSpaceRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Space save(Space space) {
        String sql = """
            INSERT INTO spaces (
                id,
                name,
                description,
                status,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                description = excluded.description,
                status = excluded.status,
                updated_at = excluded.updated_at
            """;

        jdbcTemplate.update(
            sql,
            space.id().toString(),
            space.name(),
            space.description(),
            space.status().name(),
            space.createdAt().toString(),
            space.updatedAt().toString()
        );

        return space;
    }

    @Override
    public Optional<Space> findById(UUID id) {
        String sql = """
            SELECT %s
            FROM spaces
            WHERE id = ?
            """.formatted(SELECT_COLUMNS);

        List<Space> results = jdbcTemplate.query(
            sql,
            SPACE_ROW_MAPPER,
            id.toString()
        );

        return results.stream().findFirst();
    }

    @Override
    public List<Space> findAllActiveOrderByUpdatedAtDesc() {
        String sql = """
            SELECT %s
            FROM spaces
            WHERE status = ?
            ORDER BY updated_at DESC, id ASC
            """.formatted(SELECT_COLUMNS);

        return jdbcTemplate.query(
            sql,
            SPACE_ROW_MAPPER,
            SpaceStatus.ACTIVE.name()
        );
    }

    @Override
    public List<Space> findAll() {
        String sql = """
            SELECT %s
            FROM spaces
            ORDER BY updated_at DESC, id ASC
            """.formatted(SELECT_COLUMNS);

        return jdbcTemplate.query(
            sql,
            SPACE_ROW_MAPPER
        );
    }

    private static Space mapSpace(
        ResultSet resultSet,
        int rowNumber
    ) throws SQLException {

        return new Space(
            UUID.fromString(resultSet.getString("id")),
            resultSet.getString("name"),
            resultSet.getString("description"),
            SpaceStatus.valueOf(resultSet.getString("status")),
            Instant.parse(resultSet.getString("created_at")),
            Instant.parse(resultSet.getString("updated_at"))
        );
    }
}
