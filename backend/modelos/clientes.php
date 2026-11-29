<?php
    class clientes{
        //atributos
        private $conexion;

        public function __construct($conexion){
            $this->conexion = $conexion;
        }

        //metodos de clase

        public function consulta(){
            $sql = "SELECT cl.*, c.nombre AS ciudad FROM clientes cl
                    INNER JOIN ciudad c ON cl.id_ciudad = c.id_ciudad ORDER BY cl.nombre ASC";

            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }
        
        public function insertar($params){
            $cedula = !empty(trim($params->cedula)) ? "'" . trim($params->cedula) . "'" : "NULL";

            $sql = "INSERT INTO clientes(cedula, nombre, telefono, correo, direccion, id_ciudad) 
                    VALUES($cedula, '$params->nombre', '$params->telefono', '$params->correo', '$params->direccion', $params->id_ciudad)";

            mysqli_query($this->conexion, $sql) or die(mysql_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se inserto el registro";

            return $vec;
        }

        public function editar($id, $params){
            $cedula = !empty(trim($params->cedula)) ? "'" . trim($params->cedula) . "'" : "NULL"; 

            $sql = "UPDATE clientes SET cedula = $cedula, nombre = '$params->nombre', telefono = '$params->telefono', correo = '$params->correo', direccion = '$params->direccion',  id_ciudad = $params->id_ciudad WHERE id_cliente = $id";

            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se editó el registro";

            return $vec;
        }

        public function eliminar($id){
            $sql = "DELETE FROM clientes WHERE id_cliente = $id";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se eliminó el registro";

            return $vec;
        }
        
    }

?>