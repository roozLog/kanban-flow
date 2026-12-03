package com.kanbanflow.controller;

import com.kanbanflow.dto.BoardResponse;
import com.kanbanflow.dto.ColumnMoveRequest;
import com.kanbanflow.dto.ColumnRenameRequest;
import com.kanbanflow.service.BoardService;
import com.kanbanflow.service.ColumnService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** 쓰기 API는 최신 보드 전체를 응답한다. */
@RestController
public class ColumnController {

    private final ColumnService columnService;
    private final BoardService boardService;

    public ColumnController(ColumnService columnService, BoardService boardService) {
        this.columnService = columnService;
        this.boardService = boardService;
    }

    @PatchMapping("/api/columns/{columnId}")
    public BoardResponse rename(@PathVariable long columnId, @RequestBody ColumnRenameRequest req) {
        return boardService.getBoard(columnService.rename(columnId, req.title()));
    }

    @PatchMapping("/api/columns/{columnId}/move")
    public BoardResponse move(@PathVariable long columnId, @RequestBody ColumnMoveRequest req) {
        return boardService.getBoard(columnService.move(columnId, req.position()));
    }

    @DeleteMapping("/api/columns/{columnId}")
    public BoardResponse delete(@PathVariable long columnId) {
        return boardService.getBoard(columnService.delete(columnId));
    }
}
