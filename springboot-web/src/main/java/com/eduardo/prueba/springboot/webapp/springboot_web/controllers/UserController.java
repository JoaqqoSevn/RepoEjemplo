package com.eduardo.prueba.springboot.webapp.springboot_web.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;



@Controller
public class UserController {

    @GetMapping("/details")
    public String details(Model model){

        model.addAttribute("title", "SprinBoot");
        model.addAttribute("name", "Eduardo");
        model.addAttribute("lastname", "Baeza");

        return "details";
    }

    @GetMapping("/formulario")
    public String formulario(Model model){

        model.addAttribute("title", "Formulario Simple");
        model.addAttribute("name", "Formulario de Contacto");

        return "formulario";
    }
}
