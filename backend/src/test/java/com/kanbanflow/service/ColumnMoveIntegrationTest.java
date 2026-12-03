package com.kanbanflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.kanbanflow.exception.BadRequestException;
import com.kanbanflow.exception.NotFoundException;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class ColumnMoveIntegrationTest {

    @Autowired JdbcTemplate jdbc;
    @Autowired ColumnService columnService;

    long boardId;
    long a;
    long b;
    long c;

    @BeforeEach
    void setUp() {
        boardId = jdbc.queryForObject("SELECT TG_BOARD_SEQ.NEXTVAL FROM DUAL", Long.class);
        jdbc.update("INSERT INTO TG_BOARD (BOARD_SEQ, BOARD_TITLE) VALUES (?, 'TEST-MOVE')", boardId);
        a = newColumn(1000);
        b = newColumn(2000);
        c = newColumn(3000);
    }

    @Test
    void move_updatesOnlyOrder() {
        columnService.move(c, BigDecimal.valueOf(500));

        assertEquals(List.of(c, a, b), order());
    }

    @Test
    void move_rebalancesWhenGapTooSmall() {
        columnService.move(c, new BigDecimal("1000.5"));

        assertEquals(List.of(a, c, b), order());
        assertEquals(List.of(1000L, 2000L, 3000L), jdbc.queryForList(
                "SELECT POSITION FROM TG_BOARD_COLUMN WHERE BOARD_SEQ = ? ORDER BY POSITION", Long.class, boardId));
    }

    @Test
    void move_rejectsMissingPositionAndUnknownColumn() {
        assertThrows(BadRequestException.class, () -> columnService.move(a, null));
        assertThrows(NotFoundException.class, () -> columnService.move(-1, BigDecimal.ONE));
    }

    private List<Long> order() {
        return jdbc.queryForList(
                "SELECT COLUMN_SEQ FROM TG_BOARD_COLUMN WHERE BOARD_SEQ = ? ORDER BY POSITION", Long.class, boardId);
    }

    private long newColumn(int position) {
        long id = jdbc.queryForObject("SELECT TG_BOARD_COLUMN_SEQ.NEXTVAL FROM DUAL", Long.class);
        jdbc.update("INSERT INTO TG_BOARD_COLUMN (COLUMN_SEQ, BOARD_SEQ, COLUMN_TITLE, STATUS_CD, POSITION)"
                + " VALUES (?, ?, 'T', 'STATUS001', ?)", id, boardId, position);
        return id;
    }
}
