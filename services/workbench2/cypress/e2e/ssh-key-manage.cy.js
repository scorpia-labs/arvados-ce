// Copyright (C) The Arvados Authors. All rights reserved.
//
// SPDX-License-Identifier: AGPL-3.0

describe("SSH public key management", () => {
    let activeUser;

    before(function () {
        // Only set up common users once. These aren't set up as aliases because
        // aliases are cleaned up after every test. Also it doesn't make sense
        // to set the same users on beforeEach() over and over again, so we
        // separate a little from Cypress' 'Best Practices' here.
        cy.getUser("user", "Active", "User", false, true)
            .as("activeUser")
            .then(function () {
                activeUser = this.activeUser;
            });
    });

    function doAddKeyTest(keyName, keyContent) {
        cy.loginAs(activeUser);
        cy.goToPath("/ssh-keys-admin");

        cy.get("button[data-cy='add-new-ssh-key']").click();
        cy.get("input[name='publicKey']").fill(keyContent);
        cy.get("input[name='name']").fill(keyName);
        cy.get("button[data-cy='form-submit-btn']").click();
        cy.get("div[data-cy='snackbar'] div[role='alert'] span")
            .contains("Public key has been successfully created.")
            .should("be.visible");
        cy.get("main table td").contains(keyName).should("exist");
    }

    it("adds a new RSA key", () => {
        const keyName = `Test RSA key ${Math.floor(999999 * Math.random())} (8192 bits)`;
        const keyContent = `ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAAEAQCpquYVt0yCFNC2lm/me65YGNKIDhzJgZbxAjJe7U8wu6rhq44Uz4nB1+Tr8dS1iG7wCBXSzJkMl9LjF2WyTi85OQ1/Y/0av3B4I2E52O1d9/xYDHU0IsmxJmh6t/2t5FPhzUQ7P2AjQA4lwgEksbxrAliBgPHJ+Ga1w4fNEqcDZydpSgNQM8EQ29WVOkK6ZVT/PPRVN4jUzMxRkOYzIsa7BcAiOkyZ0UDC3ZpEKcittyoLJFLRmcZk4+8eC4pNRZkMGIdSYfaXnC2kLHczzAHvIYe4z9JoIBCdGzz+w0VrhyYfBBV6hALFlsTalbQ4oVNc4ZPMMH9WC/wAa1vXyB85dENRlsUawRYTbGvgeo1inLe/7SwOzoJg/hDEMA7W2oEwOxA0R+h1RK1EFz0rPSA3iuUVPCPqU+kDkDzqUWhx/a7e7pb2/+DaCDsm4czElSv4cDc3VSfNdjF6DmVAON1nUNkF7jdJQaB0M6MFaj0++RhZEcfcttha5EcbeHwvZEojCAvUtnowMLgIdZFVngt+4t5DgBZVaa2s28nv4/JVe8kmv9l2xDMTuFC7FVgM5o/Ev7Ci5PwT52gqyU8Yi5U2JsK6D3zFzc8MvWeiCEE1Gue66fOzgHiSqRGlAk9n7TVlL9vn6dIvtCOmWqdlYdhhbf0RoxnN3Tn6xAebT7zWN8EcljjlF8zrKpJ7XSGRBrv147HtTUsVAx9cgV+wJbdTy9yxC3jkmKPubKkLwDkB2jlvqlyog/b+izZxmN1QzrdNIto9mEGma5zFWZ5wde8avevXIfrCR9gGaicujCr2TzT3R1ZqqmVA5tWE2SLwklzsql3NAOZlA7wLu5W8exED/FYfBbV+zTe9K2LkLwRrP4JusKfDiIjUpO+5cXBioxPXR28i7z0Jb/AUPB645IR6ZKu/IvmZpdTpY9VRoqLAUFYJ5uH+uaat4fWuhNiJdQmBxgtS4pByXi/HurmN+fJJfo+Zu9UsGS6NQfOYmMzeDeQBNCNQ64GPUrtAeBwgIk3Qx0r+tbQHwap/+xt6UJfoSB3QON2RLuvj6zDVn4ihc6PAuO0oaBcUnxs9nVqmToUiTBf9dYJxulrPvKXAiIgQMi+mR8LZGY+3EJVUnMyaE1RTHCRCmpMHorK0aQ27BUKjFWsSK7mXsMNgR6PrC5doX8gL1VlHwtEV76Z9/cpgSfohAQB+ekgqfhL1KwwwyGfpYapdgiaEcKaaynmNbIwwCm9qGgeYEL66MNQrmwTG0m/BvFff9u+8wruRMhWQyqLrjhNXDfdR3WhUGtKW/3qsReuJL91obx4C0AGUx0r92oGvgUZo/MDhbGAjQqrbKLeLMCNBg9HW3cbp+HxFUW7z ${keyName}`;
        doAddKeyTest(keyName, keyContent);
    });

    it("adds a new Ed25519 key", () => {
        const keyName = `Test Ed25519 key ${Math.floor(999999 * Math.random())} (8192 bits)`;
        const keyContent = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMDYMMyHskXXKhskNSXJcBGvBGEICaJR8ggbFklMpr2F ${keyName}`;
        doAddKeyTest(keyName, keyContent);
    });

    it("adds a new Ed25519 key", () => {
        const keyName = `Test MLDSA44-Ed25519 key ${Math.floor(999999 * Math.random())} (8192 bits)`;
        const keyContent = `ssh-mldsa44-ed25519 AAAAE3NzaC1tbGRzYTQ0LWVkMjU1MTkAAAVA03Wjk2oaLDeZ3QS6rSnZR9EexUEx4QG89My398pHgdayEphDASmZGrFc3iNgQ5rc6vsLG8OfyqRMgmHx/kLKbufk0rC8hOOe+BB3ISyJw3Jb2J/ostUS73u3u8uDRdb+p+uJVCitsSdkATFVzjMa5v7+jhnGbe7ufH/EXxUB7Uibf27dwkVva2r76/9Q3n0HhJq5cuc9YMmduS/kGRXp7331trXfgW0QX8XHRJvHKfbba+mGgAdsqFxYdVGs4iOFMV5OiXf5CTWGTmVrY9hz3Eo1awSnfFW9l/DpXv4vyLp8KR2X/dcNH04tAajE2AIdiJEiL5idZjeowhIBzkmcCWpzCsJ8LWpixi7RDQsMqdx8/35xu5PsxAssCoXeW1syS85N3IBmFdZ6IVOvdXo9BoJh0zHk69DxnPjDb6rl7OMnQopubAqDHV/lWDcvLKbK/lWZ0bd7D4mkQV/akvHHGIGQe6U1ANSS6pM+HFZrQuyfOXY9U2/J4VFtrvZOE4MpVM+dOp+tKH2qiZ8Gc5+68SzxauPSkCZRgi5xs24+5ZoEeUfzC8x93MlOh6oWRhLr1CTaRWKl6pi1MqKOdNomwo4APnNaLkqUp/u10u1d7X856p49wSv8RjSU2W35eYC5DfS+2lkHjIJ8727JWpJ3bR5RU/jTrdVR5X+PD4INenEvjTGj6w1iZ+ky9RhG8mjzuxI/pK8J2QxzeChl/z8MmixDUvDseqIGBi5hMHLVNjYWBur4dJhwm4Wll/KBW06NF5teOX6o97TxHal9lakpUCCZihsAbvRct2zsYb6EZqp0z0i0TZWyibXm/vGgXEYXg0YQtU2N6ycr1pWVfStStbsZiDLW57HGhSHKxJZXEzVTtlZkDWxgV3gvK+OKG/05ryFHpT7JsM9RmqVTQZedayPypjbe+YEBTVdfHJPiiWEekiFEEgyccFywbKsMT4Gctchm6iq6Ya8Ryye7VJOkoTRO4QifHClVWmTbySnnRjEp5DwS1JbOMoJbZijS4gTXPO90Wirb7wYc3Gmsf5QLQZX3so0kjRBqO4fua2WRG0y9vd6SQ84qZRBdGhJ9cD+MzZK07U8SRWZVPaTGe+ArLO62mSl8fop+YFhayKspWwNNXDlsR8QK59dOooIUjQ8z49TIk3zYRAry154+TIbSHRmJ4tiYLNtHkc3idkfbXBDW/Iuu9nEI3eE/VBnSCh576dRAaw4v8P4ieKLV7lLOjl8/N3h1xrqHigmjbmCWT3zgm2yf64snVxfuFnMzwaREnZfYO5ZKxcv+27kEJ6myL2Sj0/hXz1wVbGEmusCnU2kx1e/3v58WjfBOJy5p/rQfnw4W2Avqc/LSY8/Moj970Le2upqjFbxyPHUJ7ADzF67LRvSZEApqEqkP9/mB7ndBet5zTnnCuKM4+pmvcdWdf4LOEjXSRuhWKttAUeeKz8I2W7dF/QISz5qkO9oci9Kh+VPGzysPOnurVorW9TUvzOCjksTuSSO6vJouzrV6Cate1i0RPpNGtFUpzea4sGnZK926pS6DN2qjB6Q0boysPg+0P5i2fqaKbJ2xAUtSTfAb8GqqrMC+prv4K6gIYBDbT88c81vZWPSN314nXleMIpZ6lBLLIzb9gPkiEB3WHAx3mAPCGAGS0gSAamTy6LZhaklZuCHVWTq6TbzaPS5DTYGjTzCyvMo3wjJdADtNbhwHc2ZtPAlDRrhRXRuDb0AXSYwYs13T3hvLCYgmHOq6vYmY0DkfFfv34w5rQHN3odM+yPoL9qnnf9j2DJnL8t+x ${keyName}`;
        doAddKeyTest(keyName, keyContent);
    });
});
