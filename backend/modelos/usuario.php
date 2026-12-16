<?php
    class usuario{
        //atributos
        private $conexion;

        public function __construct($conexion){
            $this->conexion = $conexion;
        }

        //metodos de clase

        public function consulta(){
            $sql = "SELECT * FROM usuario ORDER BY id_usuario ASC";
            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }

        public function eliminar($id){
            $sql = "DELETE FROM usuario WHERE id_usuario = $id";                  
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Usuario eliminado";

            return $vec;

        }

        public function insertar($params){
            $sql = "INSERT INTO usuario(nombre, clave, correo, rol_usuario) 
                    VALUES('$params->nombre', '$params->clave', '$params->correo', '$params->rol_usuario')";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Usuario registrado correctamente";

            return $vec;
        }

        public function editar($id, $params){        
            $sql = "UPDATE usuario SET nombre = '$params->nombre', clave = '$params->clave', correo = '$params->correo', rol_usuario = '$params->rol_usuario' WHERE id_usuario = $id";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Usuario actualizado correctamente";

            return $vec;
        }
        
    }

?>