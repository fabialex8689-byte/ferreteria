<?php
    class ciudad{
        //atributos
        private $conexion;

        public function __construct($conexion){
            $this->conexion = $conexion;
        }

        //metodos de clase

        public function consulta(){
            $sql = "SELECT c.*, d.nombre AS departamento
                    FROM ciudad c
                    LEFT JOIN departamento d ON c.id_departamento = d.id_departamento
                    ORDER BY c.nombre ASC";

            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }

        public function consulta2($id_departamento){
            $sql = "SELECT * FROM ciudad WHERE id_departamento = $id_departamento ORDER BY nombre";
            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }

        public function eliminar($id){
            $sql = "DELETE FROM ciudad WHERE id_ciudad = $id";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se elimino el registro";

            return $vec;

        }

        public function insertar($params){
            $sql = "INSERT INTO ciudad(nombre, id_departamento) VALUES('$params->nombre', $params->id_departamento)";
            
            mysqli_query($this->conexion, $sql) or die(mysqli_error(this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se inserto el registro";

            return $vec;
        }

        public function editar($id, $params){
            $sql = "UPDATE ciudad SET nombre = '$params->nombre', id_departamento = $params->id_departamento WHERE id_ciudad = $id";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conecion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se edito el registro";

            return $vec;
        }
    }

?>