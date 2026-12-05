"""Tokens personales y atajo de Siri (Fase 8): esquema, gestión desde Ajustes y captura."""

import logging
from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Connection, text
from sqlalchemy.orm import Session as DbSession

from app import security
from app.config import get_settings
from app.models import ApiToken, Concept
from tests.helpers import (
    HEADERS,
    NOW,
    FakeEmailProvider,
    find_user,
    forgot,
    invite,
    register,
    reset,
    signup,
    token_of,
    verify,
)

BETO = "beto@example.com"
CAROL = "carol@example.com"
SIRI = "/api/v1/siri/concepts"
NEW_PASSWORD = "otra-clave-segura-7"


def auth(session: str) -> dict[str, str]:
    return {**HEADERS, "Cookie": f"cb_session={session}"}


def create_token(client: TestClient, session: str, name: str = "iPhone"):
    return client.post("/api/v1/tokens", json={"name": name}, headers=auth(session))


def new_token(client: TestClient, session: str, name: str = "iPhone") -> str:
    response = create_token(client, session, name)
    assert response.status_code == 201
    return response.json()["token"]


def list_tokens(client: TestClient, session: str) -> list[dict[str, object]]:
    return client.get("/api/v1/tokens", headers=auth(session)).json()["items"]


def revoke(client: TestClient, session: str, token_id: str):
    return client.delete(f"/api/v1/tokens/{token_id}", headers=auth(session))


def siri(client: TestClient, token: str | None, text_: object = "CI/CD"):
    # Sin cookie ni cabecera CSRF: así llama el atajo.
    headers = {"Authorization": f"Bearer {token}"} if token is not None else {}
    return client.post(SIRI, json={"text": text_}, headers=headers)


@pytest.fixture
def ana(client: TestClient, orm: DbSession, mailer: FakeEmailProvider) -> str:
    return token_of(signup(client, orm, mailer))


@pytest.fixture
def beto(client: TestClient, orm: DbSession, mailer: FakeEmailProvider, ana: str) -> str:
    return token_of(signup(client, orm, mailer, email=BETO))


@pytest.fixture
def carol_en(client: TestClient, orm: DbSession, mailer: FakeEmailProvider, ana: str) -> str:
    invite(orm, CAROL)
    register(client, email=CAROL, language="en")
    return token_of(verify(client, mailer.last_code(), CAROL))


def concepts_of(orm: DbSession, email: str = "ana@example.com") -> list[Concept]:
    user = find_user(orm, email)
    assert user is not None
    return orm.query(Concept).filter(Concept.user_id == user.id).all()


# --- Esquema ---------------------------------------------------------------------------------


def test_la_tabla_tiene_rls_sin_politicas(db: Connection) -> None:
    enabled = db.execute(
        text("select relrowsecurity from pg_class where relname = 'api_tokens'")
    ).scalar_one()
    assert enabled is True
    policies = db.execute(
        text("select count(*) from pg_policies where tablename = 'api_tokens'")
    ).scalar_one()
    assert policies == 0


def test_borrar_la_cuenta_borra_sus_tokens(client: TestClient, orm: DbSession, ana: str) -> None:
    new_token(client, ana)
    response = client.request(
        "DELETE", "/api/v1/me", json={"password": "caballo-grapa-azul"}, headers=auth(ana)
    )
    assert response.status_code == 200
    assert orm.query(ApiToken).count() == 0


# --- Gestión desde Ajustes -------------------------------------------------------------------


def test_crear_un_token_lo_muestra_una_vez_y_guarda_solo_su_hash(
    client: TestClient, orm: DbSession, ana: str
) -> None:
    response = create_token(client, ana, "  iPhone de Ana  ")
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "iPhone de Ana"
    assert data["token"].startswith("cb_")
    assert data["last_used_at"] is None
    stored = orm.query(ApiToken).one()
    assert stored.token_hash == security.hash_token(data["token"])
    assert data["token"] not in stored.token_hash


def test_la_lista_no_muestra_el_valor_ni_el_hash(client: TestClient, ana: str) -> None:
    value = new_token(client, ana)
    items = list_tokens(client, ana)
    assert len(items) == 1
    assert set(items[0]) == {"id", "name", "created_at", "last_used_at"}
    assert value not in str(items)


@pytest.mark.parametrize("name", ["", "   ", "x" * 61])
def test_el_nombre_es_obligatorio_y_corto(client: TestClient, ana: str, name: str) -> None:
    response = create_token(client, ana, name)
    assert response.status_code == 422
    assert list_tokens(client, ana) == []


def test_crear_exige_la_cabecera_csrf(client: TestClient, ana: str) -> None:
    response = client.post(
        "/api/v1/tokens", json={"name": "iPhone"}, headers={"Cookie": f"cb_session={ana}"}
    )
    assert response.status_code == 403


def test_sin_sesion_no_se_gestionan_tokens(client: TestClient) -> None:
    assert client.get("/api/v1/tokens").status_code == 401
    assert client.post("/api/v1/tokens", json={"name": "x"}, headers=HEADERS).status_code == 401


def test_maximo_cinco_tokens_vigentes(client: TestClient, ana: str) -> None:
    for n in range(5):
        new_token(client, ana, f"t{n}")
    response = create_token(client, ana, "sexto")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "too_many_tokens"
    revoke(client, ana, list_tokens(client, ana)[0]["id"])
    assert create_token(client, ana, "sexto").status_code == 201


def test_revocar_lo_quita_de_la_lista_y_deja_de_valer(client: TestClient, ana: str) -> None:
    value = new_token(client, ana)
    token_id = list_tokens(client, ana)[0]["id"]
    assert revoke(client, ana, token_id).json() == {"ok": True}
    assert list_tokens(client, ana) == []
    response = siri(client, value)
    assert response.status_code == 401
    assert "Token no válido" in response.json()["message"]
    # Revocar dos veces: ya no existe.
    assert revoke(client, ana, token_id).status_code == 404


def test_aislamiento_un_token_ajeno_es_404(client: TestClient, ana: str, beto: str) -> None:
    new_token(client, ana)
    token_id = list_tokens(client, ana)[0]["id"]
    assert list_tokens(client, beto) == []
    assert revoke(client, beto, token_id).status_code == 404
    assert len(list_tokens(client, ana)) == 1


def test_un_id_inexistente_es_404(client: TestClient, ana: str) -> None:
    response = revoke(client, ana, "00000000-0000-0000-0000-000000000000")
    assert response.status_code == 404


# --- Siri ------------------------------------------------------------------------------------


def test_siri_crea_el_concepto_en_cola_y_confirma_en_espanol(
    client: TestClient, orm: DbSession, ana: str
) -> None:
    value = new_token(client, ana)
    response = siri(client, value, "  CI/CD  ")
    assert response.status_code == 201
    assert response.json() == {"message": "Listo: «CI/CD» ya está en tu Cuaderno."}
    [concept] = concepts_of(orm)
    assert concept.title == "CI/CD"
    assert concept.source == "siri"
    assert concept.language == "es"
    assert concept.job.status == "pending"  # la ficha la genera el reloj


def test_siri_no_llama_a_la_ia(client: TestClient, ai, ana: str) -> None:
    siri(client, new_token(client, ana))
    assert ai.calls == []


def test_siri_responde_en_el_idioma_de_la_cuenta(client: TestClient, carol_en: str) -> None:
    response = siri(client, new_token(client, carol_en), "Docker")
    assert response.json() == {"message": "Done: “Docker” is in your Notebook."}


def test_siri_anota_el_ultimo_uso(client: TestClient, ana: str, clock: dict[str, datetime]) -> None:
    value = new_token(client, ana)
    clock["now"] = NOW + timedelta(hours=1)
    siri(client, value)
    used = list_tokens(client, ana)[0]["last_used_at"]
    assert datetime.fromisoformat(str(used)) == NOW + timedelta(hours=1)


def test_siri_no_necesita_cabecera_csrf_ni_acepta_la_cookie(client: TestClient, ana: str) -> None:
    # Con la cookie de sesión y sin Bearer no vale: el atajo solo usa el token.
    response = client.post(SIRI, json={"text": "CI/CD"}, headers=auth(ana))
    assert response.status_code == 401


@pytest.mark.parametrize(
    "authorization", [None, "", "Bearer", "Bearer ", "Basic abc", "Bearer cb_inventado", "cb_x"]
)
def test_sin_token_valido_es_401_con_mensaje(client: TestClient, authorization) -> None:
    headers = {} if authorization is None else {"Authorization": authorization}
    response = client.post(SIRI, json={"text": "CI/CD"}, headers=headers)
    assert response.status_code == 401
    data = response.json()
    assert "Invalid or revoked token" in data["message"]
    assert data["error"]["code"] == "unauthorized"


def test_cuenta_suspendida_sus_tokens_dejan_de_valer(
    client: TestClient, orm: DbSession, ana: str
) -> None:
    value = new_token(client, ana)
    user = find_user(orm)
    assert user is not None
    user.disabled_at = NOW
    orm.flush()
    assert siri(client, value).status_code == 401


@pytest.mark.parametrize("dictated", ["", "   ", None])
def test_texto_vacio_pide_repetir(client: TestClient, orm: DbSession, ana: str, dictated) -> None:
    response = siri(client, new_token(client, ana), dictated)
    assert response.status_code == 422
    assert response.json()["message"] == "No te entendí. Dime el concepto otra vez."
    assert concepts_of(orm) == []


def test_texto_demasiado_largo(client: TestClient, orm: DbSession, ana: str) -> None:
    response = siri(client, new_token(client, ana), "x" * 201)
    assert response.status_code == 422
    assert response.json()["message"] == "Es demasiado largo. Di solo el concepto."
    assert concepts_of(orm) == []


def test_el_titulo_largo_se_recorta_en_el_mensaje(client: TestClient, ana: str) -> None:
    response = siri(client, new_token(client, ana), "a" * 150)
    assert response.status_code == 201
    assert "a" * 79 + "…" in response.json()["message"]


def test_limite_diario_con_mensaje_para_siri(
    client: TestClient, orm: DbSession, ana: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(get_settings(), "daily_concept_limit", 1)
    value = new_token(client, ana)
    assert siri(client, value, "uno").status_code == 201
    response = siri(client, value, "dos")
    assert response.status_code == 429
    assert response.json()["message"] == "Has llegado al límite de hoy; vuelve mañana."
    assert response.json()["error"]["code"] == "daily_limit_reached"
    assert len(concepts_of(orm)) == 1


def test_treinta_por_hora_y_token(
    client: TestClient, ana: str, clock: dict[str, datetime], monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(get_settings(), "daily_concept_limit", 100)
    value = new_token(client, ana)
    for n in range(30):
        assert siri(client, value, f"concepto {n}").status_code == 201
    response = siri(client, value, "uno más")
    assert response.status_code == 429
    assert response.json()["message"] == (
        "Demasiados conceptos seguidos. Prueba dentro de un rato."
    )
    assert response.json()["error"]["retry_after"] > 0
    clock["now"] = NOW + timedelta(hours=1, seconds=1)
    assert siri(client, value, "uno más").status_code == 201


def test_restablecer_la_contrasena_revoca_los_tokens(
    client: TestClient, mailer: FakeEmailProvider, ana: str
) -> None:
    value = new_token(client, ana)
    mailer.sent.clear()
    forgot(client)
    assert reset(client, mailer.last_code(), NEW_PASSWORD).status_code == 200
    assert siri(client, value).status_code == 401


def test_cambiar_la_contrasena_no_revoca_los_tokens(client: TestClient, ana: str) -> None:
    value = new_token(client, ana)
    response = client.post(
        "/api/v1/me/change-password",
        json={"current_password": "caballo-grapa-azul", "new_password": NEW_PASSWORD},
        headers=auth(ana),
    )
    assert response.status_code == 200
    assert siri(client, value).status_code == 201


def test_los_registros_no_contienen_el_token_ni_el_concepto(
    client: TestClient, ana: str, caplog: pytest.LogCaptureFixture
) -> None:
    value = new_token(client, ana)
    with caplog.at_level(logging.DEBUG):
        siri(client, value, "concepto-secreto")
    assert value not in caplog.text
    assert "concepto-secreto" not in caplog.text
