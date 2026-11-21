# Applet Dev Test

A small example Applet for RightPlace. It exists to try out adding an Applet from a Git
repository; it does nothing useful on its own.

## What it does

- Shows a page with a greeting.
- `hello` answers with a short greeting.
- `countItems` counts the "Applet Dev Test" items in your projects. To do that it asks for
  one permission, **read resources**, which you can allow or leave off when you add it.

It sends nothing anywhere and stores nothing outside RightPlace.

## Adding it to RightPlace

In RightPlace, open **Add Applet** (or **Settings → Applets**), choose **Add from Git**, and
paste this repository's address:

```
https://github.com/wiredwp/applet-dev-test
```

RightPlace reads this page, shows you what the Applet asks for, and downloads the released
package from the `release/` folder. Nothing is built on your computer.

This Applet is not certified by RightPlace, so RightPlace asks you to approve it with your
computer's password or fingerprint before it runs.

## For developers

The repository is an ordinary Applet project made with `rprp applet init`:

- `applet.json`: the Applet's name, id, version and the permissions it asks for.
- `src/`: the page.
- `methods-rs/`: the methods, in Rust.
- `release/`: the built packages. `release/index.json` lists each version with its size and
  SHA-256.

A new version is built on the developer's machine with `rprp applet release` and the
`release/` folder is committed. The check workflow in `.github/workflows/` verifies on every
push that `applet.json` and `release/index.json` are well formed and that every listed
package exists with the stated size and SHA-256. Building in the workflow is not possible yet.
