package com.kanbanflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.kanbanflow.exception.BadRequestException;
import com.kanbanflow.exception.NotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class ColumnRenameIntegrationTest {

    @Autowired JdbcTemplate jdbc;
    @Autowired ColumnService columnService;

    @Test
    void rename_trimsTitleAndKeepsStatus() {
        long id = newColumn();

        columnService.rename(id, "  새 이름  ");

        assertEquals("새 이름", jdbc.queryForObject(
                "SELECT COLUMN_TITLE FROM TG_BOARD_COLUMN WHERE COLUMN_SEQ = ?", String.class, id));
        assertEquals("STATUS001", jdbc.queryForObject(
                "SELECT STATUS_CD FROM TG_BOARD_COLUMN WHERE COLUMN_SEQ = ?", String.class, id));
    }

    @Test
    void rename_rejectsInvalidTitleAndUnknownColumn() {
        long id = newColumn();

        assertThrows(BadRequestException.class, () -> columnService.rename(id, "   "));
        assertThrows(BadRequestException.class, () -> columnService.rename(id, "a".repeat(101)));
        assertThrows(NotFoundException.class, () -> columnService.rename(-1, "이름"));
    }

    private long newColumn() {
        long id = jdbc.queryForObject("SELECT TG_BOARD_COLUMN_SEQ.NEXTVAL FROM DUAL", Long.class);
        jdbc.update("INSERT INTO TG_BOARD_COLUMN (COLUMN_SEQ, BOARD_SEQ, COLUMN_TITLE, STATUS_CD, POSITION, REG_DATE, UPD_DATE)"
                + " VALUES (?, 1, '원래 이름', 'STATUS001', 999000, SYSDATE, SYSDATE)", id);
        return id;
    }
}
