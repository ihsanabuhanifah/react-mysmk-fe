import { Formik } from 'formik'
import React, { useEffect, useState } from 'react'
import { Select, Form } from 'semantic-ui-react'
import { getOptionsText } from '../../../utils/format'
import PanelFilterSiswa from '../../../components/PanelFilterSiswa'

const FilterHasilUjian = ({ params, setParams, setVisible, dataMapel }) => {
	let [mp, setMp] = useState('Semua Mapel')
  let [kls, setKls] = useState('Semua Kelas')

	const onSubmit = (values, { resetForm }) => {
		setParams((prev) => {
			return {
				...prev,
        nama_mapel: mp === 'Semua Mapel' ? '' : mp,
        kelas: kls === 'Semua Kelas' ? '' : kls
			}
		})
		setVisible(false)
		resetForm()
	}

  const mapelsOptions = [
    { id: 9999, nama_mapel: "Semua Mapel" },
    ...(Array.isArray(dataMapel) ? dataMapel : []),
  ];

  const kelasOptions = [
    {id: 1, kelas: 'Semua Kelas'},
    {id: 2, kelas: 'X'},
    {id: 3, kelas: 'XI'},
    {id: 4, kelas: 'XII'},
  ]

	return (
		<Formik initialValues={params} enableReinitialize onSubmit={onSubmit}>
			{({ handleSubmit, setFieldValue }) => (
				<Form onSubmit={handleSubmit}>
					<PanelFilterSiswa
						keterangan="Saring hasil ujian berdasarkan mapel & kelas"
						onTutup={() => setVisible(false)}
						onReset={() => {
									setParams((prev) => ({
										...prev,
										nama_mapel: '',
										kelas: '',
										page: 1,
									}))
									setMp('Semua Mapel')
									setKls('Semua Kelas')
									setVisible(false)
								}}
					>

						<div className="text-left">
							<Form.Field
								control={Select}
								options={getOptionsText(mapelsOptions, 'nama_mapel')}
								label={{
									children: 'Mata Pelajaran',
								}}
								onChange={(event, data) => {
									setMp(data?.value)
								}}
								placeholder="Mata Pelajaran"
								search
								value={mp}
							/>
						</div>
						<div className="text-left">
							<Form.Field
								control={Select}
								options={getOptionsText(kelasOptions, 'kelas')}
								label={{
									children: 'Kelas',
								}}
								onChange={(event, data) => {
									setKls(data?.value)
								}}
								placeholder="Kelas"
								search
								value={kls}
							/>
						</div>
					</PanelFilterSiswa>
				</Form>
			)}
		</Formik>
	)
}

export default FilterHasilUjian
