#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Servidor local do Painel de Aditivos (SESA/CE).
Serve a interface web e gerencia a persistência dos processos e histórico.
"""

import argparse
import http.server
import json
import os
import re
import socket
import sqlite3
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from datetime import datetime

DEFAULT_PORT = 8787
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(BASE_DIR, "web")
DATA_DIR = os.environ.get("DATA_DIR", BASE_DIR)
DB_PATH = os.path.join(DATA_DIR, "carrinhos.db")
SUITE_API_URL = "https://suite.prod.papel-zero.suite.ce.gov.br"

# Mapa oficial das etapas da esteira e suas unidades correspondentes
ETAPAS = {
    1: "SUPERINTENDÊNCIA",
    2: "SESA/SEADE",
    3: "SESA/COCGE",
    4: "ISGH (E-mail)",
    5: "SESA/COCGE",
    6: "SESA/COGEO",
    7: "SESA/COCGE",
    8: "SUPERINTENDÊNCIA",
    9: "SESA/COCGE",
    10: "SESA/COGCO",
    11: "SESA/SPJUR",
    12: "SESA/SEAFI",
    13: "SESA/COCGE",
    14: "SESA/SEPGI",
    15: "SESA/SPJUR",
    16: "SESA/COCGE",
    17: "ISGH (E-mail)",
    18: "SESA/SEAFI",
    19: "SESA/COGCO",
    20: "SESA/SPJUR",
    21: "CASA CIVIL",
}

ETAPAS_MANUAIS_ISGH = {4, 17}

# Carga inicial padrão dos 8 processos ativos
PROCESSOS_INICIAIS = [
    (1, "HGWA", "Aditivo de prorrogação HGWA", "24001.101977/2026-49", 10, "SESA/COGCO", "", "00 dias 01h 27m", "normal", "#eab308", "#eab308", "#fef08a"),
    (2, "HRN",  "Aditivo de prorrogação HRN",  "24001.103372/2026-92", 13, "SESA/COCGE", "", "00 dias 17h 19m", "normal", "#0f3d1e", "#0f3d1e", "#4ade80"),
    (3, "UPAs", "Aditivo de prorrogação UPAs", "24001.102427/2026-47", 10, "SESA/COGCO", "", "00 dias 01h 23m", "normal", "#e11d68", "#e11d68", "#f9a8d4"),
    (4, "HRSC", "Aditivo de prorrogação HRSC", "24001.104383/2026-90", 13, "SESA/COCGE", "", "00 dias 17h 33m", "normal", "#1d24e8", "#1d24e8", "#60a5fa"),
    (5, "HRC",  "Aditivo de prorrogação HRC",  "24001.102890/2026-99", 13, "SESA/COCGE", "", "00 dias 00h 01m", "normal", "#0284c7", "#0284c7", "#7dd3fc"),
    (6, "HELV", "Aditivo de prorrogação HELV", "24001.102424/2026-11", 10, "SESA/COGCO", "", "00 dias 01h 25m", "normal", "#6d28d9", "#6d28d9", "#c4b5fd"),
    (7, "CCC",  "Aditivo de prorrogação CCC",  "24001.102426/2026-01", 10, "SESA/COGCO", "", "00 dias 01h 24m", "normal", "#1e3a8a", "#1e3a8a", "#93c5fd"),
    (8, "HRVJ", "Aditivo de prorrogação HRVJ", "24001.103592/2026-16", 11, "SESA/SPJUR", "", "00 dias 00h 15m", "normal", "#e11d1d", "#e11d1d", "#fca5a5"),
]


def conectar_dados():
    """Abre conexão com o armazenamento local de dados."""
    os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def inicializar_dados():
    """Garante que a estrutura de armazenamento e os processos iniciais existam."""
    conn = conectar_dados()
    cur = conn.cursor()

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS processos (
            id INTEGER PRIMARY KEY,
            numero INTEGER UNIQUE,
            sigla TEXT,
            titulo TEXT,
            nup TEXT,
            etapa_atual INTEGER,
            unidade_atual TEXT,
            responsavel TEXT,
            permanencia TEXT,
            status_nivel TEXT,
            cor_box TEXT,
            cor_carro TEXT,
            cor_carro_sec TEXT,
            ultima_atualizacao TEXT
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS historico_movimentacoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            processo_numero INTEGER,
            etapa_origem INTEGER,
            etapa_destino INTEGER,
            tipo_movimento TEXT,
            justificativa TEXT,
            protocolo TEXT,
            data_hora TEXT,
            FOREIGN KEY(processo_numero) REFERENCES processos(numero)
        )
        """
    )

    # Migra automaticamente caso o banco local ainda esteja na numeração antiga de 16 carrinhos
    cur.execute("SELECT nup, numero FROM processos")
    existentes = cur.fetchall()
    nups_esperados = {item[3]: item[0] for item in PROCESSOS_INICIAIS}
    mapa_atual = {row["nup"]: row["numero"] for row in existentes if row["nup"]}
    if len(existentes) != len(PROCESSOS_INICIAIS) or any(mapa_atual.get(nup) != num for nup, num in nups_esperados.items()):
        agora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        estado_por_nup = {}
        num_antigo_para_nup = {}
        for row in cur.execute("SELECT * FROM processos").fetchall():
            if row["nup"] in nups_esperados:
                estado_por_nup[row["nup"]] = dict(row)
                num_antigo_para_nup[row["numero"]] = row["nup"]

        historico_migrado = []
        for h in cur.execute("SELECT * FROM historico_movimentacoes ORDER BY id ASC").fetchall():
            nup_h = num_antigo_para_nup.get(h["processo_numero"])
            if nup_h and nup_h in nups_esperados:
                historico_migrado.append((
                    nups_esperados[nup_h],
                    h["etapa_origem"],
                    h["etapa_destino"],
                    h["tipo_movimento"],
                    h["justificativa"],
                    h["protocolo"],
                    h["data_hora"],
                ))

        cur.execute("DELETE FROM historico_movimentacoes")
        cur.execute("DELETE FROM processos")
        for item in PROCESSOS_INICIAIS:
            num, sigla, titulo, nup, etapa, unidade, resp, perm, nivel, c_box, c_car, c_sec = item
            antigo = estado_por_nup.get(nup)
            if antigo:
                etapa = antigo["etapa_atual"]
                unidade = antigo["unidade_atual"]
                resp = antigo["responsavel"]
                perm = antigo["permanencia"]
                nivel = antigo["status_nivel"]
                atualizado_em = antigo["ultima_atualizacao"] or agora
            else:
                atualizado_em = agora
            cur.execute(
                """
                INSERT INTO processos (
                    numero, sigla, titulo, nup, etapa_atual, unidade_atual,
                    responsavel, permanencia, status_nivel, cor_box,
                    cor_carro, cor_carro_sec, ultima_atualizacao
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (num, sigla, titulo, nup, etapa, unidade, resp, perm, nivel, c_box, c_car, c_sec, atualizado_em),
            )

        if historico_migrado:
            cur.executemany(
                """
                INSERT INTO historico_movimentacoes
                    (processo_numero, etapa_origem, etapa_destino, tipo_movimento, justificativa, protocolo, data_hora)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                historico_migrado,
            )

    # Normaliza registros legados salvos antes da inclusão da etapa 19 (COGCO)
    cur.execute(
        "UPDATE processos SET etapa_atual = 21, unidade_atual = ? WHERE etapa_atual = 20 AND UPPER(unidade_atual) LIKE '%CASA CIVIL%'",
        (ETAPAS[21],),
    )
    cur.execute(
        "UPDATE processos SET etapa_atual = 20, unidade_atual = ? WHERE etapa_atual = 19 AND (UPPER(unidade_atual) LIKE '%SPJUR%' OR UPPER(unidade_atual) LIKE '%COJUR%' OR UPPER(unidade_atual) LIKE '%CELAC%')",
        (ETAPAS[20],),
    )

    conn.commit()
    conn.close()


def listar_processos():
    """Retorna todos os processos com a última observação registrada no histórico."""
    conn = conectar_dados()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT
            p.*,
            h.justificativa AS ultima_justificativa,
            h.protocolo AS ultimo_protocolo,
            h.data_hora AS ultima_movimentacao_em,
            h.etapa_destino AS ultima_etapa_registrada
        FROM processos p
        LEFT JOIN historico_movimentacoes h
            ON h.id = (
                SELECT MAX(id)
                FROM historico_movimentacoes
                WHERE processo_numero = p.numero
            )
        ORDER BY p.numero ASC
        """
    )
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows


def listar_historico():
    """Retorna o histórico completo de movimentações do mais recente ao mais antigo."""
    conn = conectar_dados()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT h.*, p.sigla, p.titulo, p.nup
        FROM historico_movimentacoes h
        LEFT JOIN processos p ON h.processo_numero = p.numero
        ORDER BY h.id DESC
        """
    )
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows


def mover_processo(numero, nova_etapa, justificativa, protocolo="", tipo_movimento="MANUAL"):
    """Atualiza a etapa e a unidade de um processo e registra a movimentação no histórico."""
    if nova_etapa not in ETAPAS:
        raise ValueError(f"Etapa {nova_etapa} inválida.")

    conn = conectar_dados()
    cur = conn.cursor()
    cur.execute("SELECT etapa_atual FROM processos WHERE numero = ?", (numero,))
    row = cur.fetchone()
    if not row:
        conn.close()
        raise LookupError(f"Processo {numero} não encontrado.")

    etapa_origem = row["etapa_atual"]
    nova_unidade = ETAPAS[nova_etapa]
    agora_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    cur.execute(
        """
        UPDATE processos
        SET etapa_atual = ?, unidade_atual = ?, ultima_atualizacao = ?
        WHERE numero = ?
        """,
        (nova_etapa, nova_unidade, agora_str, numero),
    )

    cur.execute(
        """
        INSERT INTO historico_movimentacoes
            (processo_numero, etapa_origem, etapa_destino, tipo_movimento, justificativa, protocolo, data_hora)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (numero, etapa_origem, nova_etapa, tipo_movimento, justificativa, protocolo, agora_str),
    )

    conn.commit()
    conn.close()

    return {
        "success": True,
        "numero": numero,
        "etapaOrigem": etapa_origem,
        "novaEtapa": nova_etapa,
        "unidadeAtual": nova_unidade,
        "ultimaAtualizacao": agora_str,
    }


def extrair_chave_setor_suite(status_texto):
    t = str(status_texto or "").lower()
    # Casa Civil: no SUITE aparece como "CC" (ex.: "CC", "CC/COJUR", "CC/GAB"), "Casa Civil" ou "CASACIV".
    # Verificada primeiro para evitar que setores internos da Casa Civil caiam em setores da SESA.
    if "casa civil" in t or "casaciv" in t or re.search(r"(^|[/\s\-()])cc([/\s\-()]|$)", t):
        return "CASA_CIVIL"
    # Superintendência Regional (ex.: SESA/SEADE/SRFOR): último segmento define o setor real
    # Regionais: SRFOR, SRNOR, SRCEN, SRLES, SRSUL
    if re.search(r"(^|[/\s])(srfor|srnor|srcen|srles|srsul)(\s|/|$)", t) or re.search(r"/\s*superintend[^/]*\s*$", t):
        return "SUPERINTENDENCIA"
    if "cocge" in t:
        return "COCGE"
    if "cogeo" in t:
        return "COGEO"
    if "cogco" in t:
        return "COGCO"
    if any(k in t for k in ("celac", "cojur", "spjur", "proger", "jurid")):
        return "SPJUR"
    if "seafi" in t:
        return "SEAFI"
    if "sepgi" in t:
        return "SEPGI"
    if "seade" in t:
        return "SEADE"
    if "superintend" in t or "gabsec" in t:
        return "SUPERINTENDENCIA"
    return None


def extrair_historico_setores_suite(history):
    if not isinstance(history, list):
        return []
    setores = []
    for entry in history:
        st = entry.get("status") if isinstance(entry, dict) else str(entry)
        s = extrair_chave_setor_suite(st)
        if s and (not setores or setores[-1] != s):
            setores.append(s)
    return setores


def resolver_etapa_suite(history, etapa_atual=3):
    try:
        atual = int(etapa_atual)
    except (TypeError, ValueError):
        atual = 3

    setores = extrair_historico_setores_suite(history)
    if not setores:
        return atual, ETAPAS.get(atual, "SESA"), False

    atual_suite = setores[0]
    anterior_suite = setores[1] if len(setores) > 1 else None

    # Regra explícita Casa Civil (CC): independente do carrinho e do setor anterior
    # (após sair da SEAFI ou de qualquer outro setor), ao ir para CC / Casa Civil -> Etapa 21.
    if atual_suite == "CASA_CIVIL":
        return 21, ETAPAS[21], False

    # Regra especial ISGH: etapa 4 e 17
    if atual == 4:
        if atual_suite == "COCGE":
            return 4, ETAPAS[4], True

    if atual == 17:
        if atual_suite == "COCGE":
            return 17, ETAPAS[17], True

    if atual_suite == "COCGE":
        # Se veio da SEAFI -> Etapa 13
        if anterior_suite == "SEAFI":
            return 13, ETAPAS[13], False
        # Se veio da SPJUR (etapa 15) -> Etapa 16
        if anterior_suite == "SPJUR":
            return 16, ETAPAS[16], False
        # Se veio da COGEO (etapa 6) -> Etapa 7
        if anterior_suite == "COGEO":
            return 7, ETAPAS[7], False
        # Se veio da Superintendência ou COGCO -> Etapa 9
        if anterior_suite in ("SUPERINTENDENCIA", "COGCO"):
            return 9, ETAPAS[9], False
        # Se veio da SEADE ou início:
        if anterior_suite == "SEADE" or not anterior_suite:
            if atual == 5:
                return 5, ETAPAS[5], False
            if atual == 4:
                return 4, ETAPAS[4], True
            return 3, ETAPAS[3], False
        if atual in (3, 5, 7, 9, 13, 16):
            return atual, ETAPAS[atual], False
        return 3, ETAPAS[3], False

    elif atual_suite == "SPJUR":
        # A SPJUR aparece nas etapas 11, 15 e 20 (inclui COJUR / CELAC / SPJUR)
        # Se já está na etapa 15 e no Suite aparece na COJUR/SPJUR, mantém na etapa 15
        if atual == 15:
            return 15, ETAPAS[15], False
        # Se veio da SEPGI -> Etapa 15
        if anterior_suite == "SEPGI":
            return 15, ETAPAS[15], False
        # Se veio da SEAFI -> Etapa 20
        if anterior_suite == "SEAFI":
            return 20, ETAPAS[20], False
        # Se veio da COGCO: se já passou pela SEAFI na 2ª fase (etapa 19) -> Etapa 20; senão (etapa 10) -> Etapa 11
        if anterior_suite == "COGCO":
            passou_pela_seafi = "SEAFI" in setores[1:]
            apos_segunda_fase = (
                atual >= 18
                or "SEAFI" in setores[2:]
                or (passou_pela_seafi and "SEPGI" in setores[1:])
            )
            if passou_pela_seafi and apos_segunda_fase:
                return 20, ETAPAS[20], False
            return 11, ETAPAS[11], False
        if atual >= 18:
            return 20, ETAPAS[20], False
        if atual >= 14:
            return 15, ETAPAS[15], False
        return 11, ETAPAS[11], False

    elif atual_suite == "SEAFI":
        if (anterior_suite == "COCGE" and atual >= 15) or atual >= 16:
            return 18, ETAPAS[18], False
        return 12, ETAPAS[12], False

    elif atual_suite == "COGEO":
        return 6, ETAPAS[6], False

    elif atual_suite == "COGCO":
        # A COGCO aparece nas etapas 10 e 19.
        # Regra explícita (independente do processo): o carrinho só pode ir para a Etapa 19 (COGCO)
        # quando tiver passado pela SEAFI.
        passou_pela_seafi = "SEAFI" in setores[1:]
        veio_da_seafi = anterior_suite == "SEAFI"
        apos_segunda_fase = veio_da_seafi or atual >= 18 or "SEPGI" in setores[1:]
        if passou_pela_seafi and apos_segunda_fase:
            return 19, ETAPAS[19], False
        return 10, ETAPAS[10], False

    elif atual_suite == "SEPGI":
        return 14, ETAPAS[14], False

    elif atual_suite == "CASA_CIVIL":
        return 21, ETAPAS[21], False

    elif atual_suite == "SEADE":
        return 2, ETAPAS[2], False

    elif atual_suite == "SUPERINTENDENCIA":
        if anterior_suite == "COCGE" or atual >= 6:
            return 8, ETAPAS[8], False
        return 1, ETAPAS[1], False

    return atual, ETAPAS.get(atual, "SESA"), False


def sincronizar_com_suite():
    """Consulta os processos no SUITE e atualiza as etapas automaticamente respeitando as regras do ISGH."""
    conn = conectar_dados()
    cur = conn.cursor()
    cur.execute("SELECT numero, nup, etapa_atual FROM processos ORDER BY numero ASC")
    processos = [dict(r) for r in cur.fetchall()]

    atualizados = 0
    preservados = 0
    falhas = 0

    for proc in processos:
        digits = "".join(filter(str.isdigit, proc["nup"] or ""))
        if not digits:
            preservados += 1
            continue
        try:
            search_url = f"{SUITE_API_URL}/process/search/filters"
            search_payload = json.dumps(
                {
                    "nup": digits,
                    "page": 1,
                    "order_by": {"date": "desc"},
                    "paginator_count": 5,
                }
            ).encode("utf-8")
            headers = {
                "Accept": "application/json",
                "Content-Type": "application/json;charset=UTF-8",
                "User-Agent": "Mozilla/5.0",
            }
            req = urllib.request.Request(search_url, data=search_payload, headers=headers)
            with urllib.request.urlopen(req, timeout=6) as resp:
                s_data = json.loads(resp.read().decode("utf-8"))
                results = s_data.get("results", [])
                if not results:
                    falhas += 1
                    continue

                pid = results[0]["id"]
                h_url = f"{SUITE_API_URL}/process/public-history/{pid}/"
                h_req = urllib.request.Request(
                    h_url, headers={"Accept": "application/json", "User-Agent": "Mozilla/5.0"}
                )
                with urllib.request.urlopen(h_req, timeout=6) as h_resp:
                    h_data = json.loads(h_resp.read().decode("utf-8"))
                    history = h_data.get("history", [])
                    if not history:
                        falhas += 1
                        continue

                    nova_etapa, unidade, preservado = resolver_etapa_suite(
                        history, proc["etapa_atual"]
                    )
                    if preservado:
                        preservados += 1
                    agora_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    cur.execute(
                        """
                        UPDATE processos
                        SET etapa_atual = ?, unidade_atual = ?, ultima_atualizacao = ?
                        WHERE numero = ?
                        """,
                        (nova_etapa, unidade, agora_str, proc["numero"]),
                    )
                    atualizados += 1
        except Exception as exc:
            falhas += 1
            print(f"[SUITE] Não foi possível consultar {proc['nup']}: {exc}")

    conn.commit()
    conn.close()

    return {
        "success": atualizados > 0 or (falhas == 0),
        "atualizados": atualizados,
        "preservados": preservados,
        "falhas": falhas,
        "timestamp": datetime.now().strftime("%H:%M"),
    }


class PainelRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Handler HTTP responsável por servir a interface web e os endpoints da API."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def log_message(self, format, *args):
        # Mantém o terminal limpo, exibindo apenas erros relevantes
        if args and str(args[1]).startswith(("4", "5")):
            super().log_message(format, *args)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def _enviar_json(self, dados, status=200):
        corpo = json.dumps(dados, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def _ler_json(self):
        tamanho = int(self.headers.get("Content-Length", 0))
        if tamanho <= 0:
            return {}
        bruto = self.rfile.read(tamanho)
        try:
            return json.loads(bruto.decode("utf-8"))
        except Exception:
            return {}

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        if self.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return

        if self.path == "/api/status":
            self._enviar_json({"online": True, "timestamp": datetime.now().isoformat()})
            return

        if self.path == "/api/processos":
            self._enviar_json(listar_processos())
            return

        if self.path == "/api/historico":
            self._enviar_json(listar_historico())
            return

        super().do_GET()

    def do_POST(self):
        payload = self._ler_json()

        if self.path == "/api/processos/mover":
            try:
                numero = int(payload.get("numero"))
                nova_etapa = int(payload.get("novaEtapa"))
            except (TypeError, ValueError):
                self._enviar_json({"error": "Informe o processo e a etapa de destino."}, status=400)
                return

            justificativa = str(payload.get("justificativa", "")).strip()
            protocolo = str(payload.get("protocolo", "")).strip()
            tipo_mov = str(payload.get("tipoMovimento", "MANUAL")).strip() or "MANUAL"

            try:
                resultado = mover_processo(numero, nova_etapa, justificativa, protocolo, tipo_mov)
                self._enviar_json(resultado)
            except ValueError as err:
                self._enviar_json({"error": str(err)}, status=400)
            except LookupError as err:
                self._enviar_json({"error": str(err)}, status=404)
            return

        if self.path == "/api/processos/atualizar-suite":
            resultado = sincronizar_com_suite()
            self._enviar_json(resultado)
            return

        self._enviar_json({"error": "Rota não encontrada."}, status=404)


class ThreadingPainelServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True


def encontrar_porta_disponivel(porta_inicial):
    """Retorna a porta inicial se estiver livre, ou a próxima disponível."""
    for porta in range(porta_inicial, porta_inicial + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", porta))
                return porta
            except OSError:
                continue
    raise RuntimeError("Nenhuma porta disponível encontrada para iniciar o painel.")


def iniciar_servidor(porta_desejada=None, abrir_navegador=False):
    inicializar_dados()

    porta_env = os.environ.get("PORT")
    em_nuvem = porta_env is not None

    if em_nuvem:
        host = os.environ.get("HOST", "0.0.0.0")
        porta = int(porta_env)
        url = f"http://{host}:{porta}"
    else:
        host = os.environ.get("HOST", "127.0.0.1")
        porta = encontrar_porta_disponivel(porta_desejada or DEFAULT_PORT)
        url = f"http://localhost:{porta}"

    print("==================================================", flush=True)
    print("  Painel de Aditivos - SESA/CE", flush=True)
    print(f"  Status: Sistema funcionando em {url}", flush=True)
    print("  Pressione Ctrl+C para encerrar.", flush=True)
    print("==================================================", flush=True)

    if abrir_navegador and not em_nuvem:
        def _abrir():
            time.sleep(0.6)
            webbrowser.open(url)
        threading.Thread(target=_abrir, daemon=True).start()

    with ThreadingPainelServer((host, porta), PainelRequestHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nPainel encerrado.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Servidor do Painel de Aditivos SESA/CE")
    parser.add_argument("--port", type=int, default=None, help="Porta inicial do servidor")
    parser.add_argument("--open", action="store_true", help="Abre o navegador automaticamente")
    args = parser.parse_args()
    iniciar_servidor(porta_desejada=args.port, abrir_navegador=args.open)
