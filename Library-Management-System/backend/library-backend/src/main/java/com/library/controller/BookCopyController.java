package com.library.controller;

import com.library.dto.request.BookCopyRequest;
import com.library.dto.response.BookCopyResponse;
import com.library.entity.CopyStatus;
import com.library.service.BookCopyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/book-copies")
public class BookCopyController {

    private final BookCopyService bookCopyService;

    public BookCopyController(BookCopyService bookCopyService) {
        this.bookCopyService = bookCopyService;
    }

    @GetMapping
    public ResponseEntity<List<BookCopyResponse>> getCopies(
            @RequestParam(required = false) Long bookId,
            @RequestParam(required = false) CopyStatus status,
            @RequestParam(required = false) String query) {
        return ResponseEntity.ok(bookCopyService.searchCopies(bookId, status, query));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookCopyResponse> getCopy(@PathVariable Long id) {
        return ResponseEntity.ok(bookCopyService.getCopyById(id));
    }

    @PostMapping
    public ResponseEntity<BookCopyResponse> createCopy(@Valid @RequestBody BookCopyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookCopyService.createCopy(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BookCopyResponse> updateCopy(@PathVariable Long id,
                                                       @Valid @RequestBody BookCopyRequest request) {
        return ResponseEntity.ok(bookCopyService.updateCopy(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCopy(@PathVariable Long id) {
        bookCopyService.deleteCopy(id);
        return ResponseEntity.noContent().build();
    }
}
