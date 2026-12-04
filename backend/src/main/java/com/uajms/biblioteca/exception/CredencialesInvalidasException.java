package com.uajms.biblioteca.exception;

public class CredencialesInvalidasException extends RuntimeException {
    private String message;

    public CredencialesInvalidasException() {}

    public CredencialesInvalidasException(String msg) {
        super(msg);
        this.message = msg;
    }
}