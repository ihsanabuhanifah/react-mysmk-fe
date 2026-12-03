import React from "react";
import { Table, Label, Button, Modal, Message, Dropdown, Icon } from "semantic-ui-react";
import { useQuery } from "react-query";
import LayoutPage from "../../../module/layoutPage";
import { TableLoading } from "../../../components";
import useList from "../../../hook/useList";
import { checkRole } from "../../../utils";
import { listAppLog } from "../../../api/guru/appLog";
import {
  Toolbar,
  ToolbarKiri,
  ToolbarKanan,
  KolomToolbar,
  CariToolbar,
  TombolToolbar,
} from "../../../components/ToolbarHalaman";

const LEVEL_COLOR = {
  ERROR: "red",
  WARN: "orange",
  INFO: "blue",
};

const EVENT_LABEL = {
  FE_CRASH: { label: "Crash FE", color: "red" },
  CONTROLLER_ERROR: { label: "Error Controller", color: "red" },
  EXPRESS_ERROR: { label: "Error Express", color: "red" },
  HTTP_5XX: { label: "HTTP 5xx", color: "red" },
  UNHANDLED_REJECTION: { label: "Unhandled Rejection", color: "red" },
  UNCAUGHT_EXCEPTION: { label: "Uncaught Exception", color: "red" },
  DB_CONNECT_ERROR: { label: "Error DB", color: "red" },
  HTTP_SLOW: { label: "Request Lambat", color: "orange" },
  HTTP_4XX: { label: "HTTP 4xx", color: "yellow" },
  HTTP: { label: "HTTP", color: "grey" },
  SERVER_START: { label: "Server Start", color: "green" },
};

const JENIS_OPTIONS = [
  { key: "error", value: "error", text: "Log Error (Crash FE & Server 5xx)" },
  { key: "app", value: "app", text: "Semua Log Aplikasi (Error + Lambat + 4xx)" },
];

const LIMIT_OPTIONS = [
  { key: 50, value: 50, text: "50 terbaru" },
  { key: 100, value: 100, text: "100 terbaru" },
  { key: 200, value: 200, text: "200 terbaru" },
  { key: 500, value: 500, text: "500 terbaru" },
];

export default function LogAplikasi() {
  const { roles } = useList();
  const isAdmin = checkRole(roles, "Admin") || checkRole(roles, "Super Administrator");

  if (!isAdmin) {
    return (
      <LayoutPage title="Log Aplikasi">
        <Message warning>Fitur ini hanya dapat diakses oleh Admin / Super Administrator.</Message>
      </LayoutPage>
    );
  }
  return <LogAplikasiTable />;
}

function LogAplikasiTable() {
  const [jenis, setJenis] = React.useState("error");
  const [tanggal, setTanggal] = React.useState("");
  const [limit, setLimit] = React.useState(100);
  const [keyword, setKeyword] = React.useState("");
  const [detail, setDetail] = React.useState(null);

  const params = {
    jenis,
    tanggal: tanggal || undefined,
    limit,
  };

  const { data, isLoading, isFetching, isError, refetch } = useQuery(
    ["admin-app-logs", params],
    () => listAppLog(params),
    {
      refetchOnWindowFocus: false,
      keepPreviousData: true,
      retry: 0,
      select: (r) => r.data,
    }
  );

  const items = React.useMemo(() => data?.items || [], [data]);
  const dates = React.useMemo(() => data?.dates || [], [data]);

  const dateOptions = React.useMemo(() => {
    const opsi = [{ key: "today", value: "", text: `Hari ini (${data?.tanggal || "otomatis"})` }];
    dates.forEach((d) => {
      if (d !== data?.tanggal) {
        opsi.push({ key: d, value: d, text: d });
      }
    });
    return opsi;
  }, [dates, data?.tanggal]);

  const filtered = React.useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((row) => JSON.stringify(row).toLowerCase().includes(q));
  }, [items, keyword]);

  const ringkasan = React.useMemo(() => {
    let err = 0;
    let feCrash = 0;
    let slow = 0;
    items.forEach((r) => {
      if (r.level === "ERROR") err += 1;
      if (r.event === "FE_CRASH") feCrash += 1;
      if (r.event === "HTTP_SLOW") slow += 1;
    });
    return { err, feCrash, slow };
  }, [items]);

  return (
    <LayoutPage title="Log Aplikasi">
      <DetailModal row={detail} onClose={() => setDetail(null)} />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <div className="text-xs text-gray-500">Total Entri ({data?.tanggal || "-"})</div>
          <div className="mt-1 text-xl font-semibold text-gray-800">{data?.total ?? 0}</div>
        </div>
        <div className="rounded-xl border border-red-100 bg-red-50/60 p-3">
          <div className="text-xs text-red-600">Error (ditampilkan)</div>
          <div className="mt-1 text-xl font-semibold text-red-700">{ringkasan.err}</div>
        </div>
        <div className="rounded-xl border border-pink-100 bg-pink-50/60 p-3">
          <div className="text-xs text-pink-700">Crash Frontend</div>
          <div className="mt-1 text-xl font-semibold text-pink-800">{ringkasan.feCrash}</div>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3">
          <div className="text-xs text-amber-700">Request Lambat (&ge;1s)</div>
          <div className="mt-1 text-xl font-semibold text-amber-800">{ringkasan.slow}</div>
        </div>
      </div>

      <Toolbar>
        <ToolbarKiri>
          <CariToolbar
            placeholder="Filter pesan, endpoint, halaman, user..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <KolomToolbar>
            <Dropdown
              selection
              options={JENIS_OPTIONS}
              value={jenis}
              onChange={(e, { value }) => {
                setJenis(value);
                setTanggal("");
              }}
              className="!min-w-[230px]"
            />
          </KolomToolbar>
          <KolomToolbar>
            <Dropdown
              selection
              options={dateOptions}
              value={tanggal}
              onChange={(e, { value }) => setTanggal(value)}
              className="!min-w-[175px]"
            />
          </KolomToolbar>
          <KolomToolbar>
            <Dropdown
              selection
              options={LIMIT_OPTIONS}
              value={limit}
              onChange={(e, { value }) => setLimit(value)}
              className="!min-w-[125px]"
            />
          </KolomToolbar>
        </ToolbarKiri>
        <ToolbarKanan>
          <TombolToolbar
            onClick={() => refetch()}
            disabled={isFetching}
            icon={<Icon name="refresh" loading={isFetching} />}
          >
            Muat Ulang
          </TombolToolbar>
        </ToolbarKanan>
      </Toolbar>

      {isError && (
        <Message warning>
          Gagal mengambil log aplikasi dari server. Pastikan backend terbaru (endpoint <code>/admin/app-logs</code>) sudah ter-deploy.
        </Message>
      )}

      <div className="overflow-x-auto">
        <Table celled selectable compact="very" striped>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell width={2}>Waktu (WIB)</Table.HeaderCell>
              <Table.HeaderCell width={1}>Level</Table.HeaderCell>
              <Table.HeaderCell width={2}>Event</Table.HeaderCell>
              <Table.HeaderCell width={3}>Halaman / Endpoint</Table.HeaderCell>
              <Table.HeaderCell width={5}>Ringkasan Pesan</Table.HeaderCell>
              <Table.HeaderCell width={2}>User / IP</Table.HeaderCell>
              <Table.HeaderCell width={1} textAlign="center">Detail</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <TableLoading
              count={7}
              isLoading={isLoading}
              data={filtered}
              messageEmpty="Belum ada catatan log untuk filter ini"
            >
              {filtered.map((row, idx) => {
                const ev = EVENT_LABEL[row.event] || { label: row.event || "-", color: "grey" };
                const lokasi = row.page
                  ? row.page
                  : row.method && row.path
                  ? `${row.method} ${row.path}`
                  : "-";
                const userInfo = row.user?.name
                  ? `${row.user.name} (${row.user.role || "-"})`
                  : row.userId
                  ? `User #${row.userId} (${row.role || "-"})`
                  : "-";
                const ringkas = row.message
                  ? row.message
                  : row.status !== undefined
                  ? `Status ${row.status}${row.ms !== undefined ? ` · ${row.ms} ms` : ""}`
                  : row.raw || "-";

                return (
                  <Table.Row key={`${row.time || idx}-${idx}`}>
                    <Table.Cell className="whitespace-nowrap font-mono text-xs">
                      {row.time || "-"}
                    </Table.Cell>
                    <Table.Cell>
                      <Label size="mini" color={LEVEL_COLOR[row.level] || "grey"}>
                        {row.level || "-"}
                      </Label>
                    </Table.Cell>
                    <Table.Cell>
                      <Label size="mini" basic color={ev.color}>
                        {ev.label}
                      </Label>
                    </Table.Cell>
                    <Table.Cell className="max-w-[240px] truncate font-mono text-xs" title={lokasi}>
                      {lokasi}
                    </Table.Cell>
                    <Table.Cell className="max-w-[360px] truncate text-xs" title={ringkas}>
                      {ringkas}
                    </Table.Cell>
                    <Table.Cell className="text-xs">
                      <div>{userInfo}</div>
                      {row.ip && <div className="font-mono text-[11px] text-gray-400">{row.ip}</div>}
                    </Table.Cell>
                    <Table.Cell textAlign="center">
                      <Button
                        size="mini"
                        icon="eye"
                        basic
                        color="teal"
                        onClick={() => setDetail(row)}
                        title="Lihat detail & stacktrace"
                      />
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </TableLoading>
          </Table.Body>
        </Table>
      </div>
    </LayoutPage>
  );
}

function DetailModal({ row, onClose }) {
  if (!row) return null;
  return (
    <Modal open={Boolean(row)} onClose={onClose} size="large">
      <Modal.Header>
        Detail Log — {row.event || "Log"} ({row.time || "-"})
      </Modal.Header>
      <Modal.Content scrolling>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-1 gap-2 rounded-lg bg-gray-50 p-3 sm:grid-cols-2">
            <div><strong>Level:</strong> {row.level || "-"}</div>
            <div><strong>Event:</strong> {row.event || "-"}</div>
            {row.page && <div><strong>Halaman FE:</strong> <span className="font-mono">{row.page}</span></div>}
            {row.path && <div><strong>Endpoint:</strong> <span className="font-mono">{row.method} {row.path}</span></div>}
            {row.status !== undefined && <div><strong>HTTP Status:</strong> {row.status}</div>}
            {row.ms !== undefined && <div><strong>Durasi:</strong> {row.ms} ms</div>}
            {row.appVersion && <div><strong>Versi FE:</strong> {row.appVersion}</div>}
            {row.ip && <div><strong>IP:</strong> <span className="font-mono">{row.ip}</span></div>}
            {row.user && (
              <div className="sm:col-span-2">
                <strong>User:</strong> {row.user.name || "-"} (ID: {row.user.id || "-"}, Role: {row.user.role || "-"})
              </div>
            )}
            {row.userId && (
              <div className="sm:col-span-2">
                <strong>User:</strong> ID {row.userId} (Role: {row.role || "-"})
              </div>
            )}
            {row.userAgent && (
              <div className="sm:col-span-2 text-xs text-gray-500">
                <strong>User-Agent:</strong> {row.userAgent}
              </div>
            )}
          </div>

          {row.message && (
            <div>
              <div className="mb-1 font-semibold text-gray-700">Pesan Error</div>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-red-50 p-3 font-mono text-xs text-red-800">
                {row.message}
              </pre>
            </div>
          )}

          {row.stack && (
            <div>
              <div className="mb-1 font-semibold text-gray-700">Stacktrace</div>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-900 p-3 font-mono text-xs text-gray-100">
                {row.stack}
              </pre>
            </div>
          )}

          {row.componentStack && (
            <div>
              <div className="mb-1 font-semibold text-gray-700">React Component Stack</div>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-800 p-3 font-mono text-xs text-amber-200">
                {row.componentStack}
              </pre>
            </div>
          )}

          <details className="rounded-lg border border-gray-200 p-2">
            <summary className="cursor-pointer text-xs font-medium text-gray-500">
              Data JSON mentah
            </summary>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs text-gray-700">
              {JSON.stringify(row, null, 2)}
            </pre>
          </details>
        </div>
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={onClose}>Tutup</Button>
      </Modal.Actions>
    </Modal>
  );
}
