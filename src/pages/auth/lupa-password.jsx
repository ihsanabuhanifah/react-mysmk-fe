import React from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { postLupaPassword } from "../../api/auth";

import { useNavigate } from "react-router-dom";

import { toast } from "react-toastify";
import { Form, Button, Input, Message } from "semantic-ui-react";
import Layout from "./Layout";
import LogoMySMK from "../../components/LogoMySMK";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email().required("Wajib di isi"),
});

export default function LupaPassword() {
  let [pesan, setPesan] = React.useState("");
  const initialState = {
    email: "",
  };
  let navigate = useNavigate();

  const onSubmit = async (values, { setErrors }) => {
    try {
      const result = await postLupaPassword(values);

      toast.success(result.data?.msg || "Kode telah dikirim", {
        position: "top-right",
        autoClose: 1000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
      });
      // Lanjut ke langkah input kode 6 karakter + password baru
      return navigate(
        `/reset-password?email=${encodeURIComponent(values.email)}`
      );
    } catch (err) {
      setErrors(
        err?.response?.data || { msg: "Periksa koneksi internet anda" }
      );
    }
  };

  return (
    <Layout>
      <Formik
        initialValues={initialState}
        validationSchema={LoginSchema}
        enableReinitialize
        onSubmit={onSubmit}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue,
          isSubmitting,
        }) => (
          
                  <Form onSubmit={handleSubmit}>
                    {/* <div className="flex justify-center items-center mb-14">
                      <div>
                        <Image src={LogoMySMK} />
                        <Image src={SMKMQ} />
                      </div>
                    </div> */}
                    <LogoMySMK ukuran={64} className="mb-10" />
                    <div className="mb-5 space-y-5">
                      <h1 className="text-3xl font-black">Lupa Password</h1>
                      <p className="text-justify">
                        Masukkan email yang terdaftar. Kami akan mengirimkan kode
                        6 karakter untuk mengatur ulang password.
                      </p>
                    </div>
                    {errors.msg !== undefined && (
                      <Message color="red"> {errors.msg}</Message>
                    )}

                    {pesan !== "" && (
                      <Message info>
                        <p>{pesan}</p>
                      </Message>
                    )}
                    <Form.Field
                      control={Input}
                      label="Email"
                      placeholder="Masukan Email"
                      name="email"
                      onChange={(e) => {
                        setPesan("");
                        setFieldValue("email", e.target.value);
                      }}
                      onBlur={handleBlur}
                      value={values.email}
                      disabled={isSubmitting}
                      fluid
                      icon={"envelope"}
                      iconPosition="left"
                      error={
                        errors.email &&
                        touched.email && {
                          content: `${errors?.email}`,
                          pointing: "above",
                        }
                      }
                      type="email"
                    />

                    <Button
                      content={isSubmitting ? "Mengirim kode..." : "Kirim Kode"}
                      type="submit"
                      fluid
                      size="medium"
                      color="green"
                      loading={isSubmitting}
                      disabled={isSubmitting || pesan !== ""}
                    />
                     <div className="flex items-center justify-center">
                  <button className="text-green-500 mt-5 font-poppins " onClick={()=> {
                      return navigate('/login')
                     }} type="button ">Kembali</button>
                  </div>
                  </Form>
                 
              
        )}
      </Formik>
    </Layout>
  );
}
