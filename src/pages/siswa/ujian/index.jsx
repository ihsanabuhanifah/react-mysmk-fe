import LayoutSiswa from "../../../module/layoutSiswa";
import { useExam } from "../../../api/siswa/exam";
import Card from "./Card";
import React, { useState } from "react";
import {
  Icon,
  Menu,
  Sidebar,
  Pagination,
  Dropdown,
} from "semantic-ui-react";
import useToast from "../../../hook/useToast";
import FilterUjian from "./filterUjian";
import LoadingKonten from "../../../components/LoadingKonten";
import { MdSearch, MdFilterList, MdRefresh, MdEventAvailable } from "react-icons/md";

// Halaman pengerjaan ujian (editor, live coding) baru diunduh saat siswa mulai mengerjakan
const ExamPage = React.lazy(() => import("./ExamPage"));

export default function UjianSiswa() {
  const [examActive, setExamActive] = useState(null);

  const {
    data,
    isFetching,
    dataMapel,
    refetch,
    setParams,
    params,
    handlePageChange,
    handlePageSizeChange,
  } = useExam(examActive);
  const { customToast } = useToast();
  const [visible, setVisible] = React.useState(false);

  const pageSizeOptions = [
    { key: "6", value: 6, text: "6 per halaman" },
    { key: "12", value: 12, text: "12 per halaman" },
    { key: "24", value: 24, text: "24 per halaman" },
    { key: "48", value: 48, text: "48 per halaman" },
  ];

  return (
    <LayoutSiswa title="Ujian">
      <div className="w-full">
        {/* Cari, filter & refresh */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:border-[#18a558] focus-within:bg-white">
            <MdSearch className="shrink-0 text-gray-400" size={20} />
            <input
              type="search"
              className="w-full border-0 bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400"
              onChange={(e) => {
                setParams((prev) => ({
                  ...prev,
                  judul_ujian: e.target.value,
                  page: 1,
                }));
              }}
              value={params.judul_ujian}
              placeholder="Cari judul ujian..."
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#a3dbb9] bg-[#e8f6ee] px-4 py-2.5 text-sm font-semibold text-[#128043] hover:bg-[#d1eedd] sm:flex-none"
            >
              <MdFilterList size={18} /> Filter
            </button>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#18a558] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#128043] disabled:opacity-70 sm:flex-none"
            >
              <MdRefresh size={18} className={isFetching ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {/* Filter Sidebar */}
        <Sidebar
          as={Menu}
          animation="overlay"
          direction="right"
          onHide={() => setVisible(false)}
          vertical
          visible={visible}
          width="wide"
          className="!w-80"
        >
          <FilterUjian
            params={params}
            setParams={setParams}
            setVisible={setVisible}
            dataMapel={dataMapel}
          />
        </Sidebar>

        {/* Main Content */}
        {examActive ? (
          <React.Suspense fallback={<LoadingKonten teks="Menyiapkan ujian..." />}>
            <ExamPage examActive={examActive} setExamActive={setExamActive} />
          </React.Suspense>
        ) : (
          <>
            {/* Exam Cards Grid */}
            <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {isFetching ? (
                <LoadingKonten className="col-span-full" />
              ) : data?.data.rows.length === 0 ? (
                <div className="col-span-full flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-white py-14 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f6ee] text-[#18a558]">
                    <MdEventAvailable size={28} />
                  </span>
                  <p className="m-0 text-base font-semibold text-gray-700">Tidak ada ujian yang tersedia</p>
                  <p className="m-0 text-sm text-gray-500">Ujian dari guru akan muncul di sini.</p>
                </div>
              ) : (
                data?.data.rows.map((item, index) => (
                  <Card
                    key={index}
                    item={item}
                    handleExam={() => {
                      if (item.ujian.is_hirarki) {
                        const newArr = data.data.rows.filter(
                          (val) => val.mapel_id === item.mapel_id,
                        );
                        if (item.ujian.urutan !== 1) {
                          const prevExam = newArr.find(
                            (exam) =>
                              exam.ujian.urutan === item.ujian.urutan - 1,
                          );
                          if (prevExam?.status === "finish") {
                            setExamActive(item.id);
                          } else {
                            customToast(
                              "Selesaikan ujian sebelumnya terlebih dahulu!",
                            );
                          }
                        } else {
                          setExamActive(item.id);
                        }
                      } else {
                        setExamActive(item.id);
                      }
                    }}
                  />
                ))
              )}
            </div>

            {/* Pagination Controls */}
            {data?.data.rows.length > 0 && (
              <div className="flex flex-col items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
                <div className="mb-4 flex items-center sm:mb-0">
                  <span className="mr-2 text-sm text-gray-700">
                    Items per page:
                  </span>
                  <Dropdown
                    selection
                    options={pageSizeOptions}
                    value={params.pageSize}
                    onChange={handlePageSizeChange}
                    className="!min-h-[36px]"
                  />
                </div>

                <Pagination
                  activePage={params.page}
                  totalPages={Math.ceil(data?.data.count / params.pageSize)}
                  onPageChange={handlePageChange}
                  firstItem={null}
                  lastItem={null}
                  prevItem={{ content: <Icon name="angle left" />, icon: true }}
                  nextItem={{
                    content: <Icon name="angle right" />,
                    icon: true,
                  }}
                  boundaryRange={1}
                  siblingRange={1}
                />

                <div className="mt-4 text-sm text-gray-700 sm:mt-0">
                  Menampilkan {(params.page - 1) * params.pageSize + 1} -{" "}
                  {Math.min(params.page * params.pageSize, data?.data.count)}{" "}
                  dari {data?.data.count} ujian
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </LayoutSiswa>
  );
}
