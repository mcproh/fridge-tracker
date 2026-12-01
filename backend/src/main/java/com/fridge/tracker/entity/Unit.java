package com.fridge.tracker.entity;

/** Единица измерения количества продукта. */
public enum Unit {
    PCS("шт"),
    KG("кг"),
    G("г"),
    L("л"),
    ML("мл"),
    PACK("уп");

    private final String label;

    Unit(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    /** Понимает и код (KG), и русское обозначение (кг) — удобно для импорта из файлов. */
    public static Unit parse(String text) {
        String v = text == null ? "" : text.trim();
        for (Unit u : values()) {
            if (u.name().equalsIgnoreCase(v) || u.label.equalsIgnoreCase(v)) {
                return u;
            }
        }
        throw new IllegalArgumentException(
                "Unknown unit: \"" + text + "\" (use PCS, KG, G, L, ML, PACK or шт, кг, г, л, мл, уп)");
    }
}
