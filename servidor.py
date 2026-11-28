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
    1: "Superintendência",
    2: "SESA/SEADE",
    3: "SESA/COCGE",
    4: "ISGH (E-mail)",
    5: "SESA/COCGE",
    6: "SESA/COGEO",
    7: "SESA/COCGE",
    8: "Superintendência",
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
    20: "SESA/SPJUR",
    21: "Casa Civil",
}

ETAPAS_MANUAIS_ISGH = {4, 17}

# Carga inicial padrão caso o arquivo de dados ainda não exista
PROCESSOS_INICIAIS = [
    (1,  "HUC",  "Aditivo de supressão do HUC",         "",                     9,  "SESA/COCGE",       "", "Atualização manual", "normal",   "#1d24e8", "#1d24e8", "#60a5fa"),
    (2,  "UPAs", "Aditivo de supressão UPAs",           "",                     12, "SESA/SEAFI",       "", "Atualização manual", "normal",   "#06b6d4", "#22d3ee", "#a5f3fc"),
    (3,  "HGWA", "Aditivo de supressão HGWA",           "",                     14, "SESA/SEPGI",       "", "Atualização manual", "normal",   "#65c41f", "#65c41f", "#bef264"),
    (4,  "HRVJ", "Aditivo de aporte HRVJ",              "",                     14, "SESA/SEPGI",       "", "Atualização manual", "normal",   "#f95716", "#f95716", "#fdba74"),
    (5,  "HRSC", "Aditivo de aporte HRSC",              "",                     14, "SESA/SEPGI",       "", "Atualização manual", "normal",   "#a81884", "#a81884", "#f0abfc"),
    (6,  "HRN",  "Aditivo de aporte HRN",               "",                     14, "SESA/SEPGI",       "", "Atualização manual", "normal",   "#f5a614", "#f5a614", "#fde047"),
    (7,  "HRC",  "Aditivo de aporte HRC",               "",                     14, "SESA/SEPGI",       "", "Atualização manual", "normal",   "#f59e0b", "#f59e0b", "#fde68a"),
    (8,  "HRVJ", "Aditivo de prorrogação HRVJ",         "24001.103592/2026-16", 4,  "ISGH (E-mail)",    "", "03 dias 21h 15m",    "warning",  "#e11d1d", "#e11d1d", "#fca5a5"),
    (9,  "HRSC", "Aditivo de prorrogação HRSC",         "24001.104383/2026-90", 1,  "Superintendência", "", "02 dias 18h 03m",    "normal",   "#1d24e8", "#1d24e8", "#60a5fa"),
    (10, "HRN",  "Aditivo de prorrogação HRN",          "24001.103372/2026-92", 4,  "ISGH (E-mail)",    "", "03 dias 21h 10m",    "warning",  "#0f3d1e", "#0f3d1e", "#4ade80"),
    (11, "UPAs", "Aditivo de prorrogação UPAs",         "24001.102427/2026-47", 4,  "ISGH (E-mail)",    "", "08 dias 00h 59m",    "critical", "#e11d68", "#e11d68", "#f9a8d4"),
    (12, "CCC",  "Aditivo de prorrogação CCC",          "24001.102426/2026-01", 4,  "ISGH (E-mail)",    "", "08 dias 01h 03m",    "critical", "#1e3a8a", "#1e3a8a", "#93c5fd"),
    (13, "HELV", "Aditivo de prorrogação HELV",         "24001.102424/2026-11", 4,  "ISGH (E-mail)",    "", "08 dias 01h 00m",    "critical", "#6d28d9", "#6d28d9", "#c4b5fd"),
    (14, "HGWA", "Aditivo de prorrogação HGWA",         "24001.101977/2026-49", 4,  "ISGH (E-mail)",    "", "09 dias 14h 54m",    "critical", "#eab308", "#eab308", "#fef08a"),
    (15, "HRC",  "Aditivo de prorrogação HRC",          "24001.102890/2026-99", 4,  "ISGH (E-mail)",    "", "03 dias 21h 11m",    "warning",  "#0284c7", "#0284c7", "#7dd3fc"),
    (16, "HELV", "Aditivo de alteração de perfil HELV", "",                     18, "SESA/SEAFI",       "", "Atualização manual", "normal",   "#9333ea", "#9333ea", "#d8b4fe"),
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

    # Popula os 8 processos iniciais apenas se a tabela estiver vazia
    cur.execute("SELECT COUNT(*) FROM processos")
    if cur.fetchone()[0] == 0:
        agora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cur.executemany(
            """
            INSERT OR IGNORE INTO processos (
                numero, sigla, titulo, nup, etapa_atual, unidade_atual,
                responsavel, permanencia, status_nivel, cor_box,
                cor_carro, cor_carro_sec, ultima_atualizacao
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [(*item, agora) for item in PROCESSOS_INICIAIS],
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


SETOR_PARA_ETAPAS = [
    ("COCGE", lambda t: "cocge" in t, [3, 5, 7, 9, 13, 16]),
    ("COGEO", lambda t: "cogeo" in t, [6]),
    ("COGCO", lambda t: "cogco" in t, [10]),
    ("SEPGI", lambda t: "sepgi" in t, [14]),
    ("SPJUR", lambda t: "spjur" in t, [11, 15, 20]),
    ("SEAFI", lambda t: "seafi" in t, [12, 18]),
    ("CASA_CIVIL", lambda t: "casa civil" in t or "casaciv" in t, [21]),
    ("SEADE", lambda t: "seade" in t, [2]),
    ("SUPERINTENDENCIA", lambda t: "superintend" in t or "gabsec" in t, [1, 8]),
]


def mapear_status_suite(status_texto, etapa_atual=3):
    """Resolve a etapa de destino a partir do status do SUITE respeitando etapa atual e regras do ISGH."""
    texto = str(status_texto or "").lower()
    chave = None
    etapas_setor = None

    for nome, matcher, etapas in SETOR_PARA_ETAPAS:
        if matcher(texto):
            chave = nome
            etapas_setor = etapas
            break

    if not etapas_setor:
        return etapa_atual, ETAPAS.get(etapa_atual, "SESA"), False

    if etapa_atual in ETAPAS_MANUAIS_ISGH:
        if chave == "COCGE":
            return etapa_atual, ETAPAS[etapa_atual], True
        proximas = [e for e in etapas_setor if e > etapa_atual]
        if proximas:
            return proximas[0], ETAPAS[proximas[0]], False
        return etapa_atual, ETAPAS[etapa_atual], True

    if etapa_atual in etapas_setor:
        return etapa_atual, ETAPAS[etapa_atual], False

    proximas = [e for e in etapas_setor if e > etapa_atual]
    if proximas:
        return proximas[0], ETAPAS[proximas[0]], False

    anteriores = [e for e in etapas_setor if e < etapa_atual]
    destino = anteriores[-1] if anteriores else etapas_setor[0]
    return destino, ETAPAS[destino], False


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

                    nova_etapa, unidade, preservado = mapear_status_suite(
                        history[0].get("status", ""), proc["etapa_atual"]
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
