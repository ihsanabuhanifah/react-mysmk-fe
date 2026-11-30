import { Formik } from 'formik'
import React, { useState } from 'react'
import { Select, Form, Input } from 'semantic-ui-react'
import { getOptionsText } from '../../../utils/format'
import PanelFilterSiswa from '../../../components/PanelFilterSiswa'

const FilterHasilBelajar = ({ params, setParams, setVisible, dataTa, dataKelas }) => {
	let [th, setTh] = useState('')
	let [tg, setTg] = useState('')
	let [kls, setKls] = useState('')

	const onSubmit = (values, { resetForm }) => {
		setParams((prev) => {
			return {
				...prev,
				ta_id: th,
        tanggal: tg,
				nama_kelas: kls,
			}
		})
		setVisible(false)
		resetForm()
	}

	return (
		<Formik initialValues={params} enableReinitialize onSubmit={onSubmit}>
			{({ handleSubmit, setFieldValue }) => (
				<Form onSubmit={handleSubmit}>
					<PanelFilterSiswa
						keterangan="Saring rapor berdasarkan tahun, kelas & tanggal"
						onTutup={() => setVisible(false)}
						onReset={() => {
									setParams((prev) => ({
										...prev,
										ta_id: '',
										tanggal: '',
										nama_kelas: '',
									}))
									setTh('')
									setTg('')
									setKls('')
									setVisible(false)
								}}
					>

						<div className="text-left">
							<Form.Field
								control={Select}
								options={getOptionsText(dataTa, 'nama_tahun_ajaran')}
								label={{
									children: 'Tahun Pelajaran',
								}}
								onChange={(event, data) => {
									setTh(data?.value)
								}}
								placeholder="Tahun Pelajaran"
								search
								value={th}
								clearable
							/>
						</div>
						
						<div className="text-left">
							<Form.Field
								control={Select}
								options={getOptionsText(dataKelas, 'nama_kelas')}
								label={{
									children: 'Kelas',
								}}
								onChange={(event, data) => {
									setKls(data?.value)
								}}
								placeholder="Kelas"
								search
								value={kls}
								clearable
							/>
						</div>

						<div className='text-left'>
							<Form.Field 
                type='date'
                control={Input}
                label="Tanggal"
                name="tanggal"
                onChange={(e) => setTg(e.target.value)}
              />
						</div>
					</PanelFilterSiswa>
				</Form>
			)}
		</Formik>
	)
}

export default FilterHasilBelajar
