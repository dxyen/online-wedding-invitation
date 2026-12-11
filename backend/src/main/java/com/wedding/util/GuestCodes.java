package com.wedding.util;

import java.security.SecureRandom;

/**
 * Sinh code ngan cho link rieng cua tung khach (?khach=<code>).
 * Bo cac ky tu de nham (i, l, o, 0, 1) de doc/ghi lai khong sai.
 * 6 ky tu tu bang 31 ky tu ~ 887 trieu to hop, du cho danh sach khach.
 */
public final class GuestCodes {

    private static final String ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
    private static final int LENGTH = 6;
    private static final SecureRandom RANDOM = new SecureRandom();

    private GuestCodes() {
    }

    public static String generate() {
        StringBuilder sb = new StringBuilder(LENGTH);
        for (int i = 0; i < LENGTH; i++) {
            sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }
}
