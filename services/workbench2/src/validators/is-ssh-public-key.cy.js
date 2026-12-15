// Copyright (C) The Arvados Authors. All rights reserved.
//
// SPDX-License-Identifier: AGPL-3.0

import { isSshPublicKey } from './is-ssh-public-key';

// Doing the inverse of getMpIntSegment()
function toSegment(text) {
    // First create the "size" uint32 field; only works for size not exceeding
    // 0xffff (65535).
    const sizeField = String.fromCharCode(0, 0, 0, text.length);
    return sizeField + text;
}

const ERROR_MESSAGE = 'Public key is invalid';

// 3072-bit RSA key
const goodRsaKey = 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABgQDPpavAS1wUq2+j7PgwkDS+9lm43AkdGxZo+T8qm6ZcB009EUEXya3lQolA52gg/i5aGZg4LT3t1OKxbsaClMd7sNZXYrMW9vd/utvGgAlNEbE/yXsEl2kpxt8lz7RI1XLnoWcV+aKyrsiKdrMKnZyG8CBxKdtzxHzWRl4N1BGrFJf/RnUWJv2VvM/h4/O+KXIjFokPkJ1F8yQChp5OKGkBKGXQ1vV4LjXqEXGVlgiQFM4U2NvCA8hXQR8mYm1vOsTYJzoSsnb+ewbXlVH5d7XsR5S2ULOr88vuYN/P4DF/Q3pEBi7BOyee61P3eHvhCNtb+jQMt59Vj/96y5C/reTMRo2R3B4bmX+Zxr3+DCC5tO1y+U5V39fu7cweimKXc78QDGGAVN0kz4P6P137b5WkCYIozeiBvWRsbGIlHjlGu9+0WuotdluD+OrTguuZ2zr8f32ijddO6y0J+aIdmTxQPxtmcQuRtpRfquoJGLhWAJH6mNZKbWkqqVfd5BA0TYs=';

const goodEd25519Key = "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFaXqN760gkKXxNXpeSSOmdIWbyBH/1IatlX6/BCkREQ";

const goodMldsaEd25519CompositeKey = "ssh-mldsa44-ed25519 AAAAE3NzaC1tbGRzYTQ0LWVkMjU1MTkAAAVA03Wjk2oaLDeZ3QS6rSnZR9EexUEx4QG89My398pHgdayEphDASmZGrFc3iNgQ5rc6vsLG8OfyqRMgmHx/kLKbufk0rC8hOOe+BB3ISyJw3Jb2J/ostUS73u3u8uDRdb+p+uJVCitsSdkATFVzjMa5v7+jhnGbe7ufH/EXxUB7Uibf27dwkVva2r76/9Q3n0HhJq5cuc9YMmduS/kGRXp7331trXfgW0QX8XHRJvHKfbba+mGgAdsqFxYdVGs4iOFMV5OiXf5CTWGTmVrY9hz3Eo1awSnfFW9l/DpXv4vyLp8KR2X/dcNH04tAajE2AIdiJEiL5idZjeowhIBzkmcCWpzCsJ8LWpixi7RDQsMqdx8/35xu5PsxAssCoXeW1syS85N3IBmFdZ6IVOvdXo9BoJh0zHk69DxnPjDb6rl7OMnQopubAqDHV/lWDcvLKbK/lWZ0bd7D4mkQV/akvHHGIGQe6U1ANSS6pM+HFZrQuyfOXY9U2/J4VFtrvZOE4MpVM+dOp+tKH2qiZ8Gc5+68SzxauPSkCZRgi5xs24+5ZoEeUfzC8x93MlOh6oWRhLr1CTaRWKl6pi1MqKOdNomwo4APnNaLkqUp/u10u1d7X856p49wSv8RjSU2W35eYC5DfS+2lkHjIJ8727JWpJ3bR5RU/jTrdVR5X+PD4INenEvjTGj6w1iZ+ky9RhG8mjzuxI/pK8J2QxzeChl/z8MmixDUvDseqIGBi5hMHLVNjYWBur4dJhwm4Wll/KBW06NF5teOX6o97TxHal9lakpUCCZihsAbvRct2zsYb6EZqp0z0i0TZWyibXm/vGgXEYXg0YQtU2N6ycr1pWVfStStbsZiDLW57HGhSHKxJZXEzVTtlZkDWxgV3gvK+OKG/05ryFHpT7JsM9RmqVTQZedayPypjbe+YEBTVdfHJPiiWEekiFEEgyccFywbKsMT4Gctchm6iq6Ya8Ryye7VJOkoTRO4QifHClVWmTbySnnRjEp5DwS1JbOMoJbZijS4gTXPO90Wirb7wYc3Gmsf5QLQZX3so0kjRBqO4fua2WRG0y9vd6SQ84qZRBdGhJ9cD+MzZK07U8SRWZVPaTGe+ArLO62mSl8fop+YFhayKspWwNNXDlsR8QK59dOooIUjQ8z49TIk3zYRAry154+TIbSHRmJ4tiYLNtHkc3idkfbXBDW/Iuu9nEI3eE/VBnSCh576dRAaw4v8P4ieKLV7lLOjl8/N3h1xrqHigmjbmCWT3zgm2yf64snVxfuFnMzwaREnZfYO5ZKxcv+27kEJ6myL2Sj0/hXz1wVbGEmusCnU2kx1e/3v58WjfBOJy5p/rQfnw4W2Avqc/LSY8/Moj970Le2upqjFbxyPHUJ7ADzF67LRvSZEApqEqkP9/mB7ndBet5zTnnCuKM4+pmvcdWdf4LOEjXSRuhWKttAUeeKz8I2W7dF/QISz5qkO9oci9Kh+VPGzysPOnurVorW9TUvzOCjksTuSSO6vJouzrV6Cate1i0RPpNGtFUpzea4sGnZK926pS6DN2qjB6Q0boysPg+0P5i2fqaKbJ2xAUtSTfAb8GqqrMC+prv4K6gIYBDbT88c81vZWPSN314nXleMIpZ6lBLLIzb9gPkiEB3WHAx3mAPCGAGS0gSAamTy6LZhaklZuCHVWTq6TbzaPS5DTYGjTzCyvMo3wjJdADtNbhwHc2ZtPAlDRrhRXRuDb0AXSYwYs13T3hvLCYgmHOq6vYmY0DkfFfv34w5rQHN3odM+yPoL9qnnf9j2DJnL8t+x"

describe('RSA public key validator', () => {
    it('should accept keys with comment', () => {
        expect(isSshPublicKey(goodRsaKey + " firstlast@example.com")).to.be.undefined;
        expect(isSshPublicKey(goodRsaKey + " foo\tbar\t")).to.be.undefined;
        expect(isSshPublicKey(goodRsaKey + "\n")).to.be.undefined;
    });

    it('should accept keys without comment', () => {
        expect(isSshPublicKey(goodRsaKey)).to.be.undefined;
    });

    it('should reject invalid keys', () => {
        const badKey = 'ssh-rsa bad';
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });
});

describe('Ed25519 public key validator', () => {
    it('should accept keys with comment', () => {
        expect(isSshPublicKey(goodEd25519Key + " foobar")).to.be.undefined;
    });

    it('should accept keys without comment', () => {
        expect(isSshPublicKey(goodEd25519Key)).to.be.undefined;
    });
});

describe('MLDSA44-Ed25519 public key validator', () => {
    it('should accept keys with comment', () => {
        expect(isSshPublicKey(goodMldsaEd25519CompositeKey + " foobar")).to.be.undefined;
    });

    it('should accept keys without comment', () => {
        expect(isSshPublicKey(goodMldsaEd25519CompositeKey)).to.be.undefined;
    });
});

describe("Detection of text-format errors", () => {
    // These errors are detected without inspecting decoded data. Truncation
    // and appending tests are the more UX-relevant ones.
    it("should reject key with unsupported type", () => {
        const unsupportedKey = "ssh-dss AAAAB3NzaC1kc3MAAACBANxTbA537hM9OYuWVhe0he6wkqOSNt6pRLsx+2p0/7DQKs4UoIKmVWSPLbVES0XrjGkoALEPDHb3mI6vZANXg3/LwtpbwJsnIG5i46cIUC0Uue/4ed0JHp11rGnUAIZybOV4R1BtA1l8K2pbXfwXMqy21KU4hOPHEua4FvIqLrC/AAAAFQDyS1YjrWrF3fpHAygcMSeOKYfPCQAAAIAIBlcKQHh1hYgGOA4+Ae686JkiyIXUzXipcYqVAqpPacr9Cu+zlwV9FFvkNvCJTcmQant+AwoTJ2+rPQUvAWZGdnVtmW5xHKjTO49+s8CBq/iaHF7r/t8GqUqQPFhDHEEDyQ439cmWv2NL4cC7mtADaEDSRUgpIJDgNfxo/0uW1AAAAIEAyjb0KSJjmtZL6jySmQzgHKDfQd+A9p4mCceA4v4eKeBEXOwzRUxxJEZ/PExvDwz+2r/mfRd1iow0okcL475wRRSqaPSCyddSkst2WA2hxA4ukGYvQP4y9tYMmNYpiOBU19Lpz93jQ6ejGA/wj4xAUcD5nQxYsgb1CI2uSgJyaTE=";
        expect(isSshPublicKey(unsupportedKey)).to.equal("Unknown key type (currently supported: RSA, Ed25519, MLDSA44-Ed25519)");
    });

    it("should reject key containing character outside the base64 range", () => {
        // Inject illegal character "@" in base64-encoded data.
        const badKey = goodEd25519Key.replace("ssh-ed25519 AAAA", "ssh-ed25519 @AAA");
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject key with invalid base64 sequence (truncation)", () => {
        // Remove last 3 letters in encoded data, causing base64 decoding error.
        const badKey = goodRsaKey.slice(0, -3);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject key with invalid base64 sequence (appended char)", () => {
        // Append to encoded data, causing base64 decoding error.
        const badKey = goodEd25519Key + "a";
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });
});

describe("Detection of malformed binary data in keys", () => {
    // These errors are more subtle and their reliable detection requires
    // inspecting the binary data. They're less likely to occur as a result of
    // "normal" user action though.
    it("should reject key with inconsistent key-type label", () => {
        // I.e., change the text label in the input without modifying the label
        // in the binary key data.
        let badKey = goodEd25519Key.replace("ssh-ed25519 ", "ssh-rsa ");
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);

        badKey = goodRsaKey.replace("ssh-rsa ", "ssh-ed25519 ");
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject Ed25519 key with trailing data", () => {
        // An Ed25519 key is 51 = 3 * 17 bytes, which don't require padding
        // when base64-encoded, so we can simply concatenate to the end. This
        // doesn't change the size field.
        const badKey = goodEd25519Key + window.btoa("foo");
        cy.log("Bad key (trailing data)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject RSA key with trailing data", () => {
        // Append "foo" to the binary key data (i.e. the modulus field),
        // without changing the size field.
        const badKeyData = window.atob(goodRsaKey.split(" ")[1]) + "foo";
        const badKey = `ssh-rsa ${window.btoa(badKeyData)}`;
        cy.log("Bad key (trailing data)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject truncated Ed25519 key", () => {
        // Discard last 3 bytes of key data without changing the size field.
        // This can be done by simply removing the last 4 letters from the
        // base64-encoded data.
        const badKey = goodEd25519Key.slice(0, -4);
        cy.log("Bad key (truncated)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject truncated RSA key", () => {
        // Discard last byte of key data without changing the size field.
        const badKeyData = window.atob(goodRsaKey.split(" ")[1]).slice(0, -1);
        const badKey = `ssh-rsa ${window.btoa(badKeyData)}`;
        cy.log("Bad key (truncated)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject Ed25519 key that's not precisely 32 bytes", () => {
        // Append "foo" to the 32-byte binary key (i.e. the last 32 bytes of
        // the binary key data).
        const badKeyPayload = window.atob(goodEd25519Key.split(" ")[1]).slice(-32) + "foo";
        // Reconstruct a "key" with the actual size. This truthfully puts the
        // value 35 (bytes) into the size field.
        const badKeyData = toSegment("ssh-ed25519") + toSegment(badKeyPayload);
        const badKey = `ssh-ed25519 ${window.btoa(badKeyData)}`;
        cy.log("Bad key (nonstandard size)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject RSA key with malformed modulus whose most significant bit is set", () => {
        const goodKeyData = window.atob(goodRsaKey.split(" ")[1]);
        const badByteIdx = (
            4 + 7  // size field + "ssh-rsa"
            + 4 + 3  // size field + 0x010001 (exponent)
            + 4  // size field for modulus
        );
        const badKeyChars = goodKeyData.split("");
        badKeyChars[badByteIdx] = String.fromCharCode(
            goodKeyData.charCodeAt(badByteIdx) | 0x0080  // set leading bit.
        );
        const badKey = `ssh-rsa ${window.btoa(badKeyChars.join(""))}`;
        cy.log("Bad key (wrong modulus sign)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject RSA key with too-short modulus", () => {
        const badKeyData = (
            toSegment("ssh-rsa")
            + toSegment("\u0001\u0000\u0001")  // exponent 0x010001
            + toSegment("\u0000".repeat(127))  // fake modulus
        );
        const badKey = `ssh-rsa ${window.btoa(badKeyData)}`;
        cy.log("Bad key (wrong modulus size)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject incomplete Ed25519 key without any key data", () => {
        const badKeyData = toSegment("ssh-ed25519");
        const badKey = `ssh-ed25519 ${window.btoa(badKeyData)}`;
        cy.log("Bad key (no actual key data)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });

    it("should reject incomplete RSA key without modulus", () => {
        const badKeyData = toSegment("ssh-rsa") + toSegment("\u0001\u0000\u0001");
        const badKey = `ssh-rsa ${window.btoa(badKeyData)}`;
        cy.log("Bad key (no modulus)", badKey);
        expect(isSshPublicKey(badKey)).to.equal(ERROR_MESSAGE);
    });
});
