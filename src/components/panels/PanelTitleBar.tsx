import React, { FC, useState, PropsWithChildren } from 'react'
import { useLocation, useMatch } from 'react-router-dom'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import createStyles from '@mui/styles/createStyles'
import {
  Popover,
  AppBar,
  Hidden,
  IconButton,
  Toolbar,
  Tooltip,
} from '@mui/material'
import { HiOutlineSearch } from 'react-icons/hi'

import { PanelCloseBtn } from 'components/panels'
import { routes } from 'components/config/api'
import { PANEL_TITLE_BAR_HT_MOBILE } from 'components/nav/config'
import { SplitCrumbs } from './SplitCrumbs'
import { PanelTitleRoutes } from './PanelTitleRoutes'
import { PanelTitleBarProps } from './types'
import { SearchTabs } from './SearchTabs'
import { decodeSegment } from '../../utils'

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      transition: '300ms all',
      position: 'absolute',
      top: 0,
      width: '100%',
      boxShadow: theme.shadows[12],
      [theme.breakpoints.down('md')]: {
        boxShadow:
          '0px 11px 10px 0px rgb(0 0 0 / 18%), 0px 24px 38px 3px rgb(0 0 0 / 12%), 0px 9px 46px 8px rgb(0 0 0 / 10%)',
      },
    },
    paper: {
      padding: '0 0.75rem 0.75rem',
      [theme.breakpoints.only('xs')]: {
        width: '95%',
        maxWidth: '95%',
      },
    },
    toolbar: {
      backgroundColor: theme.palette.primary.dark,
      padding: '0 0.5rem',
      justifyContent: 'space-between',
      [theme.breakpoints.only('xs')]: {
        minHeight: PANEL_TITLE_BAR_HT_MOBILE,
      },
    },
    rightSideBtns: {
      minWidth: '1.5rem', // semi-helps no horiz. align empty space on mobile
      '& > * + *': {
        marginLeft: 4,
      },
    },
  })
)

const ToggleSearchMenuBtn: FC<PropsWithChildren> = (props) => {
  const { children } = props
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const open = Boolean(anchorEl)
  const id = open ? 'map-menu-popover' : undefined
  const classes = useStyles()

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => setAnchorEl(null)

  return (
    <>
      <Tooltip title="Toggle search menu">
        <IconButton
          size="small"
          aria-label="toggle search menu"
          color="inherit"
          onClick={handleClick}
        >
          <HiOutlineSearch />
        </IconButton>
      </Tooltip>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        PaperProps={{ className: classes.paper, elevation: 24 }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {children}
      </Popover>
    </>
  )
}

export const PanelTitleBar: FC<PanelTitleBarProps> = (props) => {
  const { mapRef } = props
  const classes = useStyles({})
  const { pathname } = useLocation()
  // Lil' gross, but use Level2 route name first, otherwise Level1
  const panelTitle = decodeSegment(
    pathname.split('/')[2] || pathname.split('/')[1]
  )

  // Crumbs are hidden on Census and on the bare top-level routes (/, /Foo)
  const isCensus = useMatch(`${routes.local}/*`) !== null
  const isHome = useMatch('/') !== null
  const isLevel1Only = useMatch('/:level1') !== null
  const isExplore = useMatch('/Explore/*') !== null
  const showCrumbs = !isCensus && !isHome && !isLevel1Only

  // WISHLIST: add maximize btn on mobile
  return (
    <AppBar className={classes.root} position="static">
      <Toolbar variant="dense" className={classes.toolbar}>
        {showCrumbs && <SplitCrumbs />}
        <PanelTitleRoutes panelTitle={panelTitle} />
        <div className={classes.rightSideBtns}>
          {isExplore && (
            <ToggleSearchMenuBtn>
              {mapRef && <SearchTabs mapRef={mapRef} />}
            </ToggleSearchMenuBtn>
          )}
          <Hidden mdDown>
            <PanelCloseBtn />
          </Hidden>
        </div>
      </Toolbar>
    </AppBar>
  )
}
