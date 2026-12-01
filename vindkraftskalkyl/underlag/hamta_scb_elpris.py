#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
hamta_scb_elpris.py: hämtar SCB:s månadsstatistik över erbjudna elhandelspriser och sparar underlaget till Tabell 8 på
fliken Andelsägare i vindkraftskalkyl.html och vindkraftskalkyl_Onnerup.html.

Användning:  python hamta_scb_elpris.py
Skriver två filer i samma mapp, scb_elpris_villa_utan_elvarme.json (Tabell 8 och 10) och scb_elpris_villa_med_elvarme.json
(jämförelsen under Tabell 10): avtal om rörligt månadspris, SE1–SE4, varje månad 2022–2025, öre/kWh exklusive elskatt, moms
och nätavgift. test_andelsagare.js räknar medelvärdena ur filerna och jämför dem med tabellerna på sidan. Källa: SCB, statistikdatabasen, tabell SSDManadElhandelpris.
"""
import json
import os
import urllib.request

URL = "https://api.scb.se/OV0104/v1/doris/sv/ssd/START/EN/EN0301/EN0301A/SSDManadElhandelpris"
AR = range(2022, 2026)
OMRADEN = ["SE1", "SE2", "SE3", "SE4"]


KATEGORIER = [("2", "villa utan elvärme", "scb_elpris_villa_utan_elvarme.json"),
              ("3", "villa med elvärme", "scb_elpris_villa_med_elvarme.json")]


def hamta(kategori, namn, filnamn):
    val = lambda kod, varden: {"code": kod, "selection": {"filter": "item", "values": varden}}
    fraga = {"query": [
        val("Avtalstyp", ["rorligt"]), val("Elomrade", OMRADEN), val("Kundkategori", [kategori]),
        val("Tid", ["%dM%02d" % (a, m) for a in AR for m in range(1, 13)])],
        "response": {"format": "json"}}
    anrop = urllib.request.Request(URL, data=json.dumps(fraga).encode(),
                                   headers={"Content-Type": "application/json", "User-Agent": "vindkraftskalkyl"})
    svar = json.loads(urllib.request.urlopen(anrop, timeout=60).read().decode("utf-8-sig"))
    manader = {o: {} for o in OMRADEN}
    for rad in svar["data"]:
        _, omrade, _, tid = rad["key"]
        manader[omrade][tid] = float(rad["values"][0])
    for o in OMRADEN:
        assert len(manader[o]) == 48, (o, len(manader[o]))
    ut = {
        "kalla": URL,
        "uppdaterad_hos_scb": svar["metadata"][0]["updated"][:10],
        "avtalstyp": "avtal om rörligt månadspris",
        "kundkategori": namn,
        "enhet": "öre/kWh exklusive elskatt, moms och nätavgift",
        "manader": manader,
    }
    mal = os.path.join(os.path.dirname(os.path.abspath(__file__)), filnamn)
    with open(mal, "w", encoding="utf-8", newline="\n") as f:
        json.dump(ut, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("Sparade", mal, "(uppdaterad hos SCB", ut["uppdaterad_hos_scb"] + ")")


if __name__ == "__main__":
    for kategori in KATEGORIER:
        hamta(*kategori)
